import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jsFiles = ["course-data.js", "visualizer.js", "drafts.js", "editor-caret.js", "app.js"];

for (const file of jsFiles) {
  const src = fs.readFileSync(path.join(root, file), "utf8");
  new Function(src);
  console.log(`Syntax OK: ${file}`);
}

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "course-data.js"), "utf8"), sandbox);
vm.runInNewContext(fs.readFileSync(path.join(root, "visualizer.js"), "utf8") + "\nwindow.RustVisualizer = RustVisualizer;", sandbox);
const lessons = sandbox.window.RUST_LESSONS;
const viz = sandbox.window.RustVisualizer;

if (!Array.isArray(lessons) || lessons.length !== 28) {
  throw new Error(`Expected 28 lessons, got ${lessons?.length}`);
}

let totalCases = 0;
let fixChapters = 0;
lessons.forEach((l, idx) => {
  if (l.id !== idx + 1) throw new Error(`Lesson ${idx} has non-sequential id ${l.id}`);
  if (!l.title || !l.hint || !l.think?.question || !l.think?.answer) {
    throw new Error(`Lesson ${l.id} missing required pedagogy fields`);
  }
  if (!Array.isArray(l.hints) || l.hints.length < 2) {
    throw new Error(`Lesson ${l.id} missing multi-step hints`);
  }
  if (!Array.isArray(l.solutionNotes) || l.solutionNotes.length < 2) {
    throw new Error(`Lesson ${l.id} missing solutionNotes`);
  }
  if (!viz?.has(viz.sceneForLesson(l.id))) {
    throw new Error(`Lesson ${l.id} maps to invalid visualizer scene`);
  }
  if (!l.tutorial.includes("### 实战挑战")) {
    throw new Error(`Lesson ${l.id} tutorial missing ### 实战挑战 section`);
  }
  if (!l.starterCode?.trim() || !l.answerCode?.trim()) {
    throw new Error(`Lesson ${l.id} missing starterCode or answerCode`);
  }
  if (!Array.isArray(l.testCases) || l.testCases.length === 0) {
    throw new Error(`Lesson ${l.id} missing testCases`);
  }
  if (l.challengeType === "fix") fixChapters++;
  totalCases += l.testCases.length;
});

const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
if (/text-wrap:\s*(pretty|balance)/.test(css)) {
  throw new Error("CSS contains forbidden text-wrap: pretty/balance");
}

console.log(`Course check passed: ${lessons.length} lessons (${fixChapters} Rustlings fix challenges), ${totalCases} test cases.`);
