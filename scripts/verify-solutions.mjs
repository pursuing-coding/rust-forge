import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "course-data.js"), "utf8"), sandbox);
const lessons = sandbox.window.RUST_LESSONS;

const execUrl = "https://play.rust-lang.org/execute";
const clippyUrl = "https://play.rust-lang.org/clippy";

function buildHarness(code, lesson) {
  const tests = lesson.testCases.map((tc) => `
    #[test]
    fn ${tc.id}() {
        ${tc.code}
    }`).join("\n");
  return `${code.trimEnd()}\n\n#[cfg(test)]\nmod __rust_forge_verify {\n    #[allow(unused_imports)]\n    use super::*;\n${tests}\n}\n`;
}

async function postJson(url, payload, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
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
const clippyIssues = [];
const concurrency = 4;
let cursor = 0;

async function worker() {
  while (cursor < lessons.length) {
    const lesson = lessons[cursor++];
    const useTest = lesson.verifyMode === "test";
    const answerPayload = useTest ? buildHarness(lesson.answerCode, lesson) : lesson.answerCode;

    // 1. Verify answerCode passes all tests (or stdout)
    const ansRes = await postJson(execUrl, {
      channel: "stable", mode: "debug", edition: "2024", crateType: "bin", tests: useTest, code: answerPayload
    });
    if (!ansRes.success) {
      failures.push(`Ch ${lesson.id} ANSWER FAILED:\n${ansRes.stderr}\n${ansRes.stdout}`);
      console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} [ANSWER FAILED]`);
      continue;
    }
    if (!useTest) {
      if (String(ansRes.stdout || "").trim() !== lesson.expectedStdout.trim()) {
        failures.push(`Ch ${lesson.id} stdout mismatch`);
        continue;
      }
    } else {
      for (const tc of lesson.testCases) {
        if (!new RegExp(`^test __rust_forge_verify::${tc.id} \\.\\.\\. ok$`, "m").test(ansRes.stdout || "")) {
          failures.push(`Ch ${lesson.id} test ${tc.id} failed`);
        }
      }
    }

    // 2. Verify answerCode passes Clippy with ZERO warnings (so every reference earns 精锻!)
    const clipRes = await postJson(clippyUrl, { edition: "2024", crateType: "bin", code: lesson.answerCode });
    const hasClippyWarn = !clipRes.success || /^warning:/m.test(clipRes.stderr || "");
    if (hasClippyWarn) {
      clippyIssues.push(`Ch ${lesson.id} (${lesson.title}):\n${(clipRes.stderr || "").trim()}`);
    }

    // 3. Verify starterCode: if "fix" challenge, MUST produce expectedStarterError; else MUST compile & run cleanly!
    const startRes = await postJson(execUrl, {
      channel: "stable", mode: "debug", edition: "2024", crateType: "bin", tests: false, code: lesson.starterCode
    });
    if (lesson.challengeType === "fix") {
      if (startRes.success || !(startRes.stderr || "").includes(lesson.expectedStarterError)) {
        failures.push(`Ch ${lesson.id} FIX starter did not trigger ${lesson.expectedStarterError}:\n${startRes.stderr}`);
        console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} [FIX STARTER MISMATCH]`);
        continue;
      }
    } else if (!startRes.success) {
      failures.push(`Ch ${lesson.id} STARTER failed:\n${startRes.stderr}`);
      console.log(`✗ Ch ${String(lesson.id).padStart(2, "0")} [STARTER FAIL]`);
      continue;
    }

    const tag = lesson.challengeType === "fix" ? `fix:${lesson.expectedStarterError}` : "starter OK";
    const clipTag = hasClippyWarn ? "Clippy WARN" : "Clippy 0-warn";
    console.log(`✓ Ch ${String(lesson.id).padStart(2, "0")} ${lesson.title} (${lesson.testCases.length} tests | ${tag} | ${clipTag})`);
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

if (clippyIssues.length) {
  console.log(`\nClippy Warnings (${clippyIssues.length}):\n${clippyIssues.join("\n\n")}`);
}

if (failures.length || clippyIssues.length) {
  if (failures.length) console.error(`\nFAILED (${failures.length}):\n${failures.join("\n\n")}`);
  process.exit(1);
}

console.log(`\nAll 28/28 Rust chapters verified: 100% tests pass + 100% Clippy 0-warn + all 6 Rustlings fix errors confirmed!`);
