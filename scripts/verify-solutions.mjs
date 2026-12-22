import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "course-data.js"), "utf8"), sandbox);
const lessons = sandbox.window.RUST_LESSONS;

const endpoint = "https://play.rust-lang.org/execute";

function buildHarness(code, lesson) {
  const tests = lesson.testCases.map((tc) => `
    #[test]
    fn ${tc.id}() {
        ${tc.code}
    }`).join("\n");
  return `${code.trimEnd()}\n\n#[cfg(test)]\nmod __rust_forge_verify {\n    #[allow(unused_imports)]\n    use super::*;\n${tests}\n}\n`;
}

async function execRust(code, tests, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "stable",
        mode: "debug",
        edition: "2024",
        crateType: "bin",
        tests,
        code
      })
    });
    if (res.status === 429 && attempt < retries) {
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
}

const failures = [];
const warnings = [];
const concurrency = 4;
let cursor = 0;

async function worker() {
  while (cursor < lessons.length) {
    const lesson = lessons[cursor++];
    const useTest = lesson.verifyMode === "test";
    const answerPayload = useTest ? buildHarness(lesson.answerCode, lesson) : lesson.answerCode;

    // 1. Verify answerCode passes all tests (or stdout)
    const ansRes = await execRust(answerPayload, useTest);
    if (!ansRes.success) {
      failures.push(`Ch ${lesson.id} (${lesson.title}) ANSWER FAILED:\n${ansRes.stderr}\n${ansRes.stdout}`);
      console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} [ANSWER FAILED]`);
      continue;
    }

    if (!useTest) {
      const actual = String(ansRes.stdout || "").replace(/\r\n/g, "\n").trim();
      if (actual !== lesson.expectedStdout.trim()) {
        failures.push(`Ch ${lesson.id} stdout mismatch: got "${actual}", expected "${lesson.expectedStdout}"`);
        console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} [STDOUT MISMATCH]`);
        continue;
      }
    } else {
      for (const tc of lesson.testCases) {
        const re = new RegExp(`^test __rust_forge_verify::${tc.id} \\.\\.\\. ok$`, "m");
        if (!re.test(ansRes.stdout || "")) {
          failures.push(`Ch ${lesson.id} missing passing test ${tc.id}`);
          console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} [TEST ${tc.id} MISSING]`);
        }
      }
    }

    if (/^warning:/m.test(ansRes.stderr || "")) {
      warnings.push(`Ch ${lesson.id} (${lesson.title}):\n${ansRes.stderr.trim()}`);
    }

    // 2. Verify starterCode compiles cleanly in main() mode (zero syntax errors)
    const startRes = await execRust(lesson.starterCode, false);
    if (!startRes.success) {
      failures.push(`Ch ${lesson.id} (${lesson.title}) STARTER FAILED TO COMPILE:\n${startRes.stderr}`);
      console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} [STARTER COMPILE FAIL]`);
      continue;
    }

    console.log(`✓ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} (${lesson.testCases.length} tests + starter OK)`);
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):\n${warnings.join("\n\n")}`);
}

if (failures.length) {
  console.error(`\nFAILED (${failures.length}):\n${failures.join("\n\n")}`);
  process.exit(1);
}

console.log(`\nAll ${lessons.length}/28 Rust chapters verified cleanly on Rust Edition 2024!`);
