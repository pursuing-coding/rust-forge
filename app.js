(() => {
  const lessons = Array.isArray(window.RUST_LESSONS) ? window.RUST_LESSONS : [];
  const totalLessons = lessons.length;

  const groupDefinitions = [
    { stage: 1, title: "阶段 1 · 语言基础与表达式" },
    { stage: 2, title: "阶段 2 · 所有权、借用与切片" },
    { stage: 3, title: "阶段 3 · 结构体、枚举与错误处理" },
    { stage: 4, title: "阶段 4 · 集合、泛型、Trait 与生命周期" },
    { stage: 5, title: "阶段 5 · 函数式、智能指针与并发" },
    { stage: 6, title: "阶段 6 · 工程进阶与结课实战" }
  ];

  const courseGroups = groupDefinitions
    .map((group) => ({ ...group, lessons: lessons.filter((l) => l.stage === group.stage) }))
    .filter((group) => group.lessons.length > 0);

  const progressStorageKey = "rust-forge-progress-v1";
  const resetStorageKey = "rust-forge-reset-v1";
  const themeStorageKey = "rust-forge-theme";
  const railStorageKey = "rust-forge-rail";
  const lastLessonStorageKey = "rust-forge-last-lesson";

  const playgroundExecuteUrl = "https://play.rust-lang.org/execute";
  const playgroundFormatUrl = "https://play.rust-lang.org/format";
  const rustEdition = "2024";
  const executionTimeoutMs = 45_000;

  const defaultSources = [
    { title: "The Rust Programming Language", url: "https://doc.rust-lang.org/book/" },
    { title: "Rust Standard Library Docs", url: "https://doc.rust-lang.org/std/" }
  ];

  const RUST_CHEATSHEET = [
    {
      cat: "basics",
      tag: "let / mut",
      title: "变量绑定、可变性与遮蔽",
      code: [
        "let x = 42;            // 默认不可变 (i32)",
        "let mut count = 0u32;  // 显式可变",
        "count += 1;",
        'let x = "shadowed";    // 遮蔽可改变类型',
        "let total = (count as f64) * 2.5;"
      ].join("\n"),
      note: "Rust 不做隐式数值转换，混算请显式写 `as f64` 或 `i64::from(x)`。"
    },
    {
      cat: "basics",
      tag: "控制流",
      title: "表达式 if、区间 for 与函数尾返回",
      code: [
        'let tag = if score >= 60 { "pass" } else { "fail" };',
        "for i in 1..=5 { /* 闭区间包含 5 */ }",
        "fn double(n: i32) -> i32 {",
        "    n * 2 // 末尾无分号即返回值",
        "}"
      ].join("\n"),
      note: "函数末行多加分号会让返回类型变成 `()`，触发 `E0308`。"
    },
    {
      cat: "ownership",
      tag: "Move / Copy",
      title: "所有权转移与显式克隆",
      code: [
        'let s1 = String::from("rust");',
        "let s2 = s1;          // Move：s1 失效",
        "let s3 = s2.clone();  // 显式深拷贝堆数据",
        "let a = 10; let b = a; // i32 实现 Copy，两者均有效"
      ].join("\n"),
      note: "只读场景优先传借用 `&T`，避免为了绕过编译器随手 `.clone()`。"
    },
    {
      cat: "ownership",
      tag: "&T / &mut T",
      title: "不可变借用与可变借用",
      code: [
        "fn sum(nums: &[i32]) -> i32 { nums.iter().sum() }",
        "fn clamp_all(nums: &mut [i32]) {",
        "    for n in nums.iter_mut() {",
        "        *n = (*n).clamp(0, 100);",
        "    }",
        "}"
      ].join("\n"),
      note: "同一时刻要么任意多个 `&T`，要么唯一一个 `&mut T`，二者互斥。"
    },
    {
      cat: "ownership",
      tag: "&str / &[T]",
      title: "字符串切片与 UTF-8 安全操作",
      code: [
        'let s = "  hello rust  ";',
        'let first = s.split_whitespace().next().unwrap_or("");',
        "let len = s.chars().count(); // 按 Unicode 字符计数",
        "let rev: String = s.chars().rev().collect();"
      ].join("\n"),
      note: "函数只读参数优先写 `&str` / `&[T]`，自动兼容 `&String` 与 `&Vec<T>`。"
    },
    {
      cat: "types",
      tag: "struct / impl",
      title: "结构体封装与方法接收者",
      code: [
        "#[derive(Debug, PartialEq)]",
        "struct Counter { value: i32 }",
        "impl Counter {",
        "    fn new(v: i32) -> Self { Self { value: v } }",
        "    fn get(&self) -> i32 { self.value }",
        "    fn inc(&mut self) { self.value += 1; }",
        "}"
      ].join("\n"),
      note: "`&self` 只读，`&mut self` 修改状态，`self` 消费所有权。"
    },
    {
      cat: "types",
      tag: "enum / match",
      title: "带载荷枚举与穷尽模式匹配",
      code: [
        "enum Cmd { Move(i32, i32), Reset }",
        "match cmd {",
        "    Cmd::Move(dx, dy) => { x += dx; y += dy; }",
        "    Cmd::Reset => { x = 0; y = 0; }",
        "}"
      ].join("\n"),
      note: "尽量列出全部变体，利用编译器穷尽检查防止新增状态漏处理。"
    },
    {
      cat: "types",
      tag: "Option / Result",
      title: "空值安全与 ? 错误传播",
      code: [
        "fn parse_port(s: &str) -> Result<u16, ParseError> {",
        "    let p: u16 = s.trim().parse().map_err(|_| ParseError::BadInt)?;",
        "    if p == 0 { return Err(ParseError::Zero); }",
        "    Ok(p)",
        "}"
      ].join("\n"),
      note: "`opt.ok_or(err)?` 可将 `Option<T>` 优雅桥接为 `Result<T, E>`。"
    },
    {
      cat: "traits",
      tag: "HashMap / Entry",
      title: "高频集合与 Entry API",
      code: [
        "use std::collections::{HashMap, BTreeMap};",
        "let mut freq: HashMap<String, usize> = HashMap::new();",
        "for w in text.split_whitespace() {",
        "    *freq.entry(w.to_lowercase()).or_insert(0) += 1;",
        "}"
      ].join("\n"),
      note: "需要按键有序遍历请选 `BTreeMap`，无序高频查找选 `HashMap`。"
    },
    {
      cat: "traits",
      tag: "Trait / dyn",
      title: "泛型约束与 Trait 对象多态",
      code: [
        "trait Priceable { fn price(&self) -> u32; }",
        "fn max_of<T: PartialOrd>(xs: &[T]) -> Option<&T> { xs.iter().max_by(|a,b| a.partial_cmp(b).unwrap()) }",
        "fn total(items: &[&dyn Priceable]) -> u32 {",
        "    items.iter().map(|i| i.price()).sum()",
        "}"
      ].join("\n"),
      note: "同类型集合首选泛型静态分发；异构混合集合用 `&dyn Trait` / `Box<dyn Trait>`。"
    },
    {
      cat: "traits",
      tag: "'a / 智能指针",
      title: "生命周期标注与 Box / Rc / RefCell",
      code: [
        "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {",
        "    if x.len() >= y.len() { x } else { y }",
        "}",
        "let shared = Rc::new(RefCell::new(Vec::<String>::new()));",
        'shared.borrow_mut().push("ok".into());'
      ].join("\n"),
      note: "单线程共享可变状态用 `Rc<RefCell<T>>`，多线程换 `Arc<Mutex<T>>`。"
    },
    {
      cat: "concurrency",
      tag: "Iterator / mpsc",
      title: "迭代器链与多线程通道汇总",
      code: [
        "let sum: i64 = items.iter()",
        "    .filter_map(|s| s.parse::<i64>().ok())",
        "    .filter(|&n| n > 0).map(|n| n * n).sum();",
        "let (tx, rx) = std::sync::mpsc::channel();",
        "std::thread::spawn(move || { tx.send(sum).unwrap(); });"
      ].join("\n"),
      note: "遍历 `rx` 前别忘了 `drop(tx)` 销毁主线程多余的发送端。"
    }
  ];

  // DOM References
  const levelList = document.querySelector("#levelList");
  const lessonArticle = document.querySelector("#lessonArticle");
  const lessonColumn = document.querySelector(".lesson-column");
  const practiceColumn = document.querySelector(".practice-column");
  const codeEditor = document.querySelector("#codeEditor");
  const editorLines = document.querySelector("#editorLines");
  const consoleOutput = document.querySelector("#consoleOutput");
  const runMeta = document.querySelector("#runMeta");
  const themeToggle = document.querySelector("#themeToggle");
  const progressBar = document.querySelector("#progressBar");
  const progressPercent = document.querySelector("#progressPercent");
  const progressText = document.querySelector("#progressText");
  const resetProgress = document.querySelector("#resetProgress");
  const answerDrawer = document.querySelector("#answerDrawer");
  const answerContent = document.querySelector("#answerContent");
  const showAnswer = document.querySelector("#showAnswer");
  const closeAnswer = document.querySelector("#closeAnswer");
  const focusCode = document.querySelector("#focusCode");
  const focusModal = document.querySelector("#focusModal");
  const focusOutput = document.querySelector("#focusOutput");
  const focusRunMeta = document.querySelector("#focusRunMeta");
  const focusTestList = document.querySelector("#focusTestList");
  const focusTestSummary = document.querySelector("#focusTestSummary");
  const focusSubmit = document.querySelector("#focusSubmit");
  const nextLessonButton = document.querySelector("#nextLesson");
  const testCaseList = document.querySelector("#testCaseList");
  const testSummary = document.querySelector("#testSummary");
  const testPreviewTitle = document.querySelector("#testPreviewTitle");
  const testPreviewCode = document.querySelector("#testPreviewCode");
  const catalogToggle = document.querySelector("#catalogToggle");
  const studyGrid = document.querySelector("#studyGrid");
  const courseNav = document.querySelector("#courseNav");
  const locateButtons = document.querySelectorAll("#locateError, #focusLocateError");
  const runButtons = document.querySelectorAll("#runCode, #focusRun");
  const formatButtons = document.querySelectorAll("#formatCode, #focusFormat");
  const submitTask = document.querySelector("#submitTask");
  const returnToCode = document.querySelector("#returnToCode");
  const resetChapter = document.querySelector("#resetChapter");
  const focusLessonTitle = document.querySelector("#focusLessonTitle");
  const answerLessonTitle = document.querySelector("#answerLessonTitle");
  const railToggle = document.querySelector("#railToggle");
  const btnCheatsheet = document.querySelector("#btnCheatsheet");
  const cheatsheetModal = document.querySelector("#cheatsheetModal");
  const cheatsheetTabs = document.querySelector("#cheatsheetTabs");
  const cheatsheetBody = document.querySelector("#cheatsheetBody");
  const cheatsheetGrid = document.querySelector("#cheatsheetGrid");
  const btnCloseCheatsheet = document.querySelector("#btnCloseCheatsheet");
  const confirmModal = document.querySelector("#confirmModal");
  const confirmModalTitle = document.querySelector("#confirmModalTitle");
  const confirmModalDesc = document.querySelector("#confirmModalDesc");
  const btnCloseConfirm = document.querySelector("#btnCloseConfirm");
  const btnCancelConfirm = document.querySelector("#btnCancelConfirm");
  const btnConfirmAction = document.querySelector("#btnConfirmAction");
  const copyAnswerBtn = document.querySelector("#copyAnswerBtn");
  const applyAnswerBtn = document.querySelector("#applyAnswerBtn");
  const compactLayout = matchMedia("(max-width: 820px)");

  const iconBookOpenSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
  const iconCloseSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"/></svg>';
  const chevronDownSvg = '<svg class="hint-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const thinkChevronSvg = '<svg class="think-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const lockIconSvg = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="7.2" width="9.6" height="6.8" rx="1.8"/><path d="M5.4 7.2V5.3a2.6 2.6 0 0 1 5.2 0v1.9"/></svg>';

  // App State
  let currentLessonIndex = 0;
  let completedLessons = 0;
  let passedTestCaseIdsByLessonId = {};
  let failedTestCaseIdsByLessonId = {};
  let selectedTestCaseIdByLessonId = {};
  let progressResetId = "";
  let activeRun = null;
  let isFormatting = false;
  let errorLine;
  let activeSheet = null;
  let sheetOpener = null;
  let confirmActionHandler = null;
  let railAnimTimer = 0;
  let focusCloseTimer = 0;
  let focusOpener = null;
  let activeCheatsheetCat = "all";
  let draftStore;

  function escapeHtml(text) {
    return String(text || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function inlineCode(value) {
    let escaped = escapeHtml(value);
    escaped = escaped.replace(/`([^`]+)`/g, '<span class="code-pill">$1</span>');
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong class="prose-bold">$1</strong>');
    return escaped;
  }

  function safeExternalUrl(value) {
    try {
      const url = new URL(String(value), window.location.href);
      return url.protocol === "https:" ? escapeHtml(url.href) : "#";
    } catch {
      return "#";
    }
  }

  // Rust Syntax Highlighter (handles comments, attributes, raw & normal strings, char literals vs lifetimes, macros, keywords, std types, numbers)
  const rustTokens = [
    ["comment", /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/],
    ["attr", /#!?\[[^\]]*\]/],
    ["string", /r#"(?:[\s\S]*?)"#|"(?:\\.|[^"\\\r\n])*"|'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F_]+\}|.)|[^'\\\r\n])'/],
    ["lifetime", /'(?:static|_|\b[a-zA-Z_][a-zA-Z0-9_]*\b)/],
    ["macro", /\b[a-z_][a-z0-9_]*!/],
    ["keyword", /\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while)\b/],
    ["type", /\b(?:bool|char|str|f32|f64|i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|String|Vec|Option|Some|None|Result|Ok|Err|HashMap|HashSet|BTreeMap|BTreeSet|Box|Rc|Arc|RefCell|Cell|Mutex|Iterator|IntoIterator|From|Into|TryFrom|TryInto|Display|Debug|Clone|Copy|PartialEq|Eq|PartialOrd|Ord|Default|Send|Sync|Drop|Fn|FnMut|FnOnce|Ordering)\b/],
    ["number", /\b(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:_?(?:i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64))?)\b/]
  ];
  const rustTokenPattern = new RegExp(rustTokens.map(([, pattern]) => `(${pattern.source})`).join("|"), "gm");

  function highlightRust(code) {
    let html = "";
    let offset = 0;
    for (const match of String(code || "").matchAll(rustTokenPattern)) {
      const idx = match.slice(1).findIndex((t) => t !== undefined);
      const kind = rustTokens[idx][0];
      html += escapeHtml(code.slice(offset, match.index));
      html += `<span class="hl-${kind}">${escapeHtml(match[0])}</span>`;
      offset = match.index + match[0].length;
    }
    return html + escapeHtml(String(code || "").slice(offset));
  }

  // Storage helpers
  function readStoredProgress() {
    try {
      progressResetId = localStorage.getItem(resetStorageKey) ?? "";
      const raw = localStorage.getItem(progressStorageKey);
      if (!raw) return;
      const data = JSON.parse(raw);
      if ((data.resetId ?? "") !== progressResetId) return;
      if (Number.isInteger(data.completedLessons)) {
        completedLessons = Math.max(0, Math.min(totalLessons, data.completedLessons));
      }
      if (data.passed && typeof data.passed === "object") {
        passedTestCaseIdsByLessonId = data.passed;
      }
    } catch {}
  }

  function writeStoredProgress() {
    try {
      localStorage.setItem(progressStorageKey, JSON.stringify({
        resetId: progressResetId,
        completedLessons,
        passed: passedTestCaseIdsByLessonId
      }));
    } catch {}
  }

  function getCurrentLesson() { return lessons[currentLessonIndex]; }
  function getLessonKey(lesson) { return String(lesson.id); }
  function getTestCases(lesson) { return Array.isArray(lesson?.testCases) ? lesson.testCases : []; }
  function isLessonLocked(index) { return index > completedLessons; }
  function getPassedIds(lesson) { return new Set(passedTestCaseIdsByLessonId[getLessonKey(lesson)] || []); }
  function getFailedIds(lesson) { return new Set(failedTestCaseIdsByLessonId[getLessonKey(lesson)] || []); }

  function getSelectedTestCase(lesson) {
    const cases = getTestCases(lesson);
    const savedId = selectedTestCaseIdByLessonId[getLessonKey(lesson)];
    return cases.find((c) => c.id === savedId) || cases[0] || null;
  }

  function setPassedTestCases(lesson, ids, failedIds = []) {
    const key = getLessonKey(lesson);
    passedTestCaseIdsByLessonId[key] = Array.from(new Set(ids));
    failedTestCaseIdsByLessonId[key] = Array.from(new Set(failedIds));
    writeStoredProgress();
    renderTestCases(lesson);
    updateResetButtonState();
  }

  // Copy helper
  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    helper.remove();
    return ok;
  }

  function attachCopyButtonFeedback(button, restoreText = "复制") {
    if (!button) return;
    const prev = Number(button.dataset.copyTimer || 0);
    if (prev) window.clearTimeout(prev);
    button.textContent = "已复制";
    button.classList.add("is-copied");
    const timer = window.setTimeout(() => {
      button.textContent = restoreText;
      button.classList.remove("is-copied");
      delete button.dataset.copyTimer;
    }, 1600);
    button.dataset.copyTimer = String(timer);
  }

  // Markdown Renderer
  function renderMarkdown(markdown) {
    const lines = String(markdown || "").split(/\r?\n/);
    const html = [];
    let paragraph = [];
    let unorderedList = [];
    let orderedList = [];
    let blockquote = [];
    let tableRows = [];
    let insideCodeBlock = false;
    let codeBlockLang = "";
    let codeBlockContent = [];

    const flushParagraph = () => {
      if (paragraph.length > 0) {
        html.push(`<p>${inlineCode(paragraph.join(" "))}</p>`);
        paragraph = [];
      }
    };
    const flushUnorderedList = () => {
      if (unorderedList.length > 0) {
        html.push(`<ul>${unorderedList.map((item) => `<li>${inlineCode(item)}</li>`).join("")}</ul>`);
        unorderedList = [];
      }
    };
    const flushOrderedList = () => {
      if (orderedList.length > 0) {
        html.push(`<ol>${orderedList.map((item) => `<li>${inlineCode(item)}</li>`).join("")}</ol>`);
        orderedList = [];
      }
    };
    const flushBlockquote = () => {
      if (!blockquote.length) return;
      const first = blockquote[0];
      const match = first.match(/^\[!(WARN|TIP)\]\s*(.*)$/i);
      if (match) {
        const kind = match[1].toLowerCase();
        const title = match[2] || (kind === "warn" ? "常见避坑" : "工程提示");
        const bodyLines = blockquote.slice(1).filter(Boolean);
        const bodyHtml = bodyLines.map((l) => `<p>${inlineCode(l)}</p>`).join("");
        html.push(`<div class="lesson-callout ${kind}"><span class="callout-title">${escapeHtml(title)}</span>${bodyHtml}</div>`);
      } else {
        html.push(`<blockquote>${inlineCode(blockquote.join(" "))}</blockquote>`);
      }
      blockquote = [];
    };
    const parseCells = (row) => row.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    const flushTable = () => {
      if (tableRows.length < 2) {
        for (const r of tableRows) paragraph.push(r);
        tableRows = [];
        flushParagraph();
        return;
      }
      const headers = parseCells(tableRows[0]);
      const bodyStart = /^\|?[\s:-]+\|[\s|:-]*$/.test(tableRows[1]) ? 2 : 1;
      const bodyRows = tableRows.slice(bodyStart).map(parseCells);
      const thead = `<thead><tr>${headers.map((h) => `<th>${inlineCode(h)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${bodyRows.map((cells) => `<tr>${cells.map((c) => `<td>${inlineCode(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
      html.push(`<table class="lesson-table">${thead}${tbody}</table>`);
      tableRows = [];
    };
    const flushAll = () => {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      flushBlockquote();
      if (tableRows.length > 0) flushTable();
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (insideCodeBlock) {
        if (trimmed.startsWith("```")) {
          insideCodeBlock = false;
          const codeText = codeBlockContent.join("\n");
          const isRust = codeBlockLang === "rust" || codeBlockLang === "rs";
          const isShell = codeBlockLang === "sh" || codeBlockLang === "bash";
          const isCopyable = isRust || isShell;
          const renderedCode = isRust ? highlightRust(codeText) : escapeHtml(codeText);
          const langLabel = isRust ? "Rust" : isShell ? "Shell" : "示例";
          const preClass = isRust ? "" : isCopyable ? "" : ' class="is-output"';
          html.push(isCopyable
            ? `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span><button class="copy-snippet-btn" type="button" aria-label="复制代码">复制</button></div><pre${preClass}><code>${renderedCode}</code></pre></div>`
            : `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span></div><pre${preClass}><code>${renderedCode}</code></pre></div>`);
          codeBlockContent = [];
          codeBlockLang = "";
        } else {
          codeBlockContent.push(line);
        }
        continue;
      }

      if (trimmed.startsWith("```")) {
        flushAll();
        insideCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim().toLowerCase();
        continue;
      }
      if (!trimmed) { flushAll(); continue; }
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        flushParagraph(); flushUnorderedList(); flushOrderedList(); flushBlockquote();
        tableRows.push(trimmed);
        continue;
      }
      if (tableRows.length > 0) flushTable();
      if (trimmed.startsWith(">")) {
        flushParagraph(); flushUnorderedList(); flushOrderedList();
        blockquote.push(trimmed.slice(1).trim());
        continue;
      }
      flushBlockquote();
      const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        flushParagraph(); flushUnorderedList(); flushOrderedList();
        const level = Math.min(3, heading[1].length + 1);
        html.push(`<h${level}>${inlineCode(heading[2])}</h${level}>`);
        continue;
      }
      const ul = trimmed.match(/^-\s+(.+)$/);
      if (ul) { flushParagraph(); flushOrderedList(); unorderedList.push(ul[1]); continue; }
      const ol = trimmed.match(/^(\d+)\.\s+(.+)$/);
      if (ol) { flushParagraph(); flushUnorderedList(); orderedList.push(ol[2]); continue; }
      flushUnorderedList(); flushOrderedList();
      paragraph.push(trimmed);
    }
    flushAll();
    return html.join("");
  }

  function attachDisclosureAnimation(detailsEl, bodyEl) {
    if (!detailsEl || !bodyEl) return;
    const summary = detailsEl.querySelector("summary");
    if (!summary) return;
    let anim = null;
    summary.addEventListener("click", (event) => {
      if (typeof bodyEl.animate !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      anim?.cancel();
      if (detailsEl.open) {
        const startH = bodyEl.getBoundingClientRect().height;
        anim = bodyEl.animate(
          [{ height: `${startH}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        anim.onfinish = () => { detailsEl.open = false; anim = null; };
      } else {
        detailsEl.open = true;
        const targetH = bodyEl.scrollHeight;
        anim = bodyEl.animate(
          [{ height: "0px", opacity: 0 }, { height: `${targetH}px`, opacity: 1 }],
          { duration: 210, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        anim.onfinish = () => { anim = null; };
      }
    });
  }

  // Sticky sidebar group header sync
  let stickySyncFrame = 0;
  function syncStickyStages() {
    stickySyncFrame = 0;
    if (!courseNav) return;
    const navTop = courseNav.getBoundingClientRect().top;
    const titles = courseNav.querySelectorAll(".level-group-title");
    titles.forEach((title) => {
      const rect = title.getBoundingClientRect();
      const parentTop = title.parentElement.getBoundingClientRect().top;
      const isStuck = courseNav.scrollTop > 0 && Math.abs(rect.top - navTop) <= 1.5 && parentTop < navTop - 0.5;
      title.classList.toggle("is-stuck", isStuck);
    });
  }
  function scheduleStickyStageSync() {
    if (!stickySyncFrame) stickySyncFrame = requestAnimationFrame(syncStickyStages);
  }

  // Renderers
  function renderLevels() {
    let lessonNumber = 0;
    levelList.innerHTML = courseGroups.map((group) => `
      <section class="level-group">
        <div class="level-group-title">${escapeHtml(group.title)}</div>
        ${group.lessons.map((lesson) => {
          const itemIndex = lessonNumber++;
          const isCurrent = itemIndex === currentLessonIndex;
          const isCompleted = itemIndex < completedLessons;
          const isLocked = isLessonLocked(itemIndex);
          const statusTitle = isLocked ? "完成前一章后解锁" : isCompleted ? "已完成" : isCurrent ? "当前章节" : "已解锁";
          return `
            <button class="level-item ${isCurrent ? "is-active" : ""} ${isCompleted ? "is-completed" : ""} ${isLocked ? "is-locked" : ""}"
              type="button" data-lesson-index="${itemIndex}"
              aria-label="${escapeHtml(`${itemIndex + 1}. ${lesson.title}，${statusTitle}`)}"
              ${isCurrent ? 'aria-current="step"' : ""}
              ${isLocked ? 'disabled aria-disabled="true"' : 'aria-disabled="false"'}>
              <span class="lesson-index">${String(itemIndex + 1).padStart(2, "0")}</span>
              <span class="level-copy"><strong>${escapeHtml(lesson.title)}</strong></span>
              ${isLocked ? `<span class="lesson-lock" aria-hidden="true">${lockIconSvg}</span>` : ""}
            </button>
          `;
        }).join("")}
      </section>
    `).join("");
    scheduleStickyStageSync();
  }

  function renderLessonContent(lesson, displayIndex = currentLessonIndex) {
    const sources = lesson.sources?.length ? lesson.sources : defaultSources;
    const [guide, task] = lesson.tutorial.split(/^### 实战挑战\s*$/m);
    const goals = lesson.goals.map((goal, idx) => `
      <div class="stepper-item">
        <span class="stepper-num">${String(idx + 1).padStart(2, "0")}</span>
        <span class="stepper-text">${inlineCode(goal)}</span>
      </div>
    `).join("");

    const thinkHtml = lesson.think ? `
      <details class="think-card" id="lessonThinkCard">
        <summary>
          <span class="think-summary-left">
            <span class="think-badge">思考一下</span>
            <span class="think-question">${inlineCode(lesson.think.question)}</span>
          </span>
          ${thinkChevronSvg}
        </summary>
        <div class="disclosure-body">
          <p class="think-answer">${inlineCode(lesson.think.answer)}</p>
        </div>
      </details>
    ` : "";

    const localCmd = lesson.verifyMode === "test"
      ? `rustc --edition=2024 --test chapter-${String(lesson.id).padStart(2, "0")}.rs -o practice && ./practice`
      : `rustc --edition=2024 chapter-${String(lesson.id).padStart(2, "0")}.rs -o practice && ./practice`;

    lessonArticle.innerHTML = `
      <div class="lesson-facts">
        <span class="fact-chapter">第 ${displayIndex + 1} / ${totalLessons} 章 · ${escapeHtml(lesson.difficulty)}</span>
        <span class="fact-status" id="lessonFactStatus"></span>
      </div>
      <h1>${displayIndex + 1}. ${escapeHtml(lesson.title)}</h1>
      <section class="lesson-task" aria-labelledby="taskHeading">
        <h2 id="taskHeading">本章任务</h2>
        <div class="prose">${renderMarkdown(task || "")}</div>
      </section>
      <details class="hint-disclosure" id="lessonHintCard">
        <summary>
          <span class="hint-summary-left">
            <span class="hint-badge">提示</span>
            <span>展开解题思路</span>
          </span>
          ${chevronDownSvg}
        </summary>
        <div class="disclosure-body">
          <p class="hint-copy">${inlineCode(lesson.hint || "")}</p>
        </div>
      </details>
      <div class="prose lesson-guide">${renderMarkdown(guide || "")}</div>
      ${thinkHtml}
      ${displayIndex >= 1 ? `
        <details class="study-disclosure">
          <summary>在本机编译运行</summary>
          <p>下载源码后，使用本机 <code>rustc</code>（支持 Edition 2024）直接编译测试：</p>
          <div class="prose">
            <div class="code-example">
              <div class="code-example-bar">
                <span class="code-example-lang">Shell</span>
                <button class="copy-snippet-btn" type="button" aria-label="复制运行命令">复制</button>
              </div>
              <pre><code>${escapeHtml(localCmd)}</code></pre>
            </div>
          </div>
        </details>
      ` : ""}
      <details class="study-disclosure">
        <summary>学习目标与官方文档</summary>
        <div class="stepper-list">${goals}</div>
        <div class="source-links">${sources.map((s) =>
          `<a href="${safeExternalUrl(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.title)}</a>`
        ).join("")}</div>
      </details>
    `;

    attachDisclosureAnimation(
      lessonArticle.querySelector("#lessonHintCard"),
      lessonArticle.querySelector("#lessonHintCard .disclosure-body")
    );
    attachDisclosureAnimation(
      lessonArticle.querySelector("#lessonThinkCard"),
      lessonArticle.querySelector("#lessonThinkCard .disclosure-body")
    );
  }

  function renderTestCases(lesson = getCurrentLesson()) {
    const cases = getTestCases(lesson);
    const selected = getSelectedTestCase(lesson);
    const passedIds = getPassedIds(lesson);
    const failedIds = getFailedIds(lesson);
    const passedCount = cases.filter((c) => passedIds.has(c.id)).length;
    const allPassed = passedCount === cases.length && cases.length > 0;

    testSummary.textContent = `${passedCount}/${cases.length} 通过`;
    testSummary.classList.toggle("all-passed", allPassed);
    const modeBadge = document.querySelector("#testModeBadge");
    if (modeBadge) modeBadge.textContent = lesson.verifyMode === "stdout" ? "stdout" : "#[test]";
    if (focusTestSummary) {
      focusTestSummary.textContent = `${passedCount}/${cases.length} 通过`;
      focusTestSummary.className = allPassed ? "run-meta status-success" : "run-meta";
    }
    const factStatus = document.querySelector("#lessonFactStatus");
    if (factStatus) {
      factStatus.textContent = `${passedCount}/${cases.length} 测试通过`;
      factStatus.classList.toggle("all-passed", allPassed);
    }

    testCaseList.innerHTML = cases.map((tc) => {
      const isSelected = selected && tc.id === selected.id;
      const isPassed = passedIds.has(tc.id);
      const isFailed = !isPassed && failedIds.has(tc.id);
      const mark = isPassed ? "<span>✓</span>" : isFailed ? "<span>✗</span>" : "";
      return `
        <button class="${isSelected ? "active" : ""} ${isPassed ? "is-passed" : ""} ${isFailed ? "is-failed" : ""}"
          type="button" data-test-case-id="${escapeHtml(tc.id)}" aria-pressed="${isSelected ? "true" : "false"}">
          <span>${escapeHtml(tc.title)}</span>${mark}
        </button>
      `;
    }).join("");

    if (selected) {
      testPreviewTitle.textContent = `断言预览 · ${selected.title}`;
      const previewSource = selected.preview || selected.code || "";
      testPreviewCode.innerHTML = lesson.verifyMode === "test"
        ? highlightRust(previewSource)
        : escapeHtml(previewSource);
    }

    if (focusTestList) {
      focusTestList.innerHTML = cases.map((tc) => {
        const isPassed = passedIds.has(tc.id);
        const isFailed = !isPassed && failedIds.has(tc.id);
        const badge = isPassed ? "通过 ✓" : isFailed ? "未通过 ✗" : "待验证";
        return `
          <div class="focus-test-row ${isPassed ? "is-passed" : ""} ${isFailed ? "is-failed" : ""}">
            <span>${escapeHtml(tc.title)}</span>
            <strong>${badge}</strong>
          </div>
        `;
      }).join("");
    }
  }

  function renderAnswerContent(lesson) {
    if (copyAnswerBtn) {
      copyAnswerBtn.textContent = "复制代码";
      copyAnswerBtn.classList.remove("is-copied");
    }
    answerContent.innerHTML = `
      <p>${inlineCode(lesson.hint || "参考下面的实现完成当前章节。")}</p>
      <div class="code-example">
        <div class="code-example-bar">
          <span class="code-example-lang">Rust · main.rs</span>
        </div>
        <pre><code>${highlightRust(lesson.answerCode || "")}</code></pre>
      </div>
    `;
  }

  function renderProgress() {
    const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
    progressText.textContent = `${completedLessons}/${totalLessons} 章`;
    progressPercent.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    updateResetButtonState();
  }

  function updateResetButtonState() {
    const hasPassed = Object.values(passedTestCaseIdsByLessonId).some((ids) => Array.isArray(ids) && ids.length > 0);
    const canReset = completedLessons > 0 || (draftStore && draftStore.hasDrafts()) || hasPassed;
    resetProgress.disabled = !canReset;
    resetProgress.setAttribute("aria-disabled", canReset ? "false" : "true");
  }

  function updateChapterResetState(lesson = getCurrentLesson()) {
    if (!resetChapter) return;
    resetChapter.hidden = !lesson || codeEditor.value === (lesson.starterCode ?? "");
  }

  function setNextLessonAction(index) {
    const lesson = lessons[index];
    const canOpen = Boolean(lesson) && !isLessonLocked(index);
    nextLessonButton.hidden = !canOpen;
    nextLessonButton.disabled = !canOpen;
    nextLessonButton.dataset.lessonIndex = canOpen ? String(index) : "";
    if (canOpen) {
      nextLessonButton.setAttribute("aria-label", `进入第 ${index + 1} 章：${lesson.title}`);
    }
  }

  // Editor Chrome Sync
  function syncHighlight(textarea, highlightNode) {
    if (!highlightNode) return;
    highlightNode.innerHTML = `<span>${highlightRust(textarea.value)}\u200b</span>`;
  }

  function updateLineNumbers(textarea, lineNode) {
    if (!lineNode) return;
    const count = Math.max(1, textarea.value.split("\n").length);
    lineNode.textContent = Array.from({ length: count }, (_, i) => String(i + 1)).join("\n");
  }

  function syncLineScroll(textarea, lineNode, highlightNode) {
    const { clientWidth, clientHeight } = textarea;
    if (lineNode) {
      if (clientHeight && lineNode.offsetHeight !== clientHeight) lineNode.style.height = `${clientHeight}px`;
      lineNode.scrollTop = textarea.scrollTop;
    }
    if (!highlightNode) highlightNode = textarea.closest(".editor-container")?.querySelector(".editor-highlight");
    if (highlightNode) {
      if (clientWidth && highlightNode.clientWidth !== clientWidth) highlightNode.style.width = `${clientWidth}px`;
      if (clientHeight && highlightNode.clientHeight !== clientHeight) highlightNode.style.height = `${clientHeight}px`;
      highlightNode.scrollTop = textarea.scrollTop;
      highlightNode.scrollLeft = textarea.scrollLeft;
    }
  }

  function syncEditorChrome(textarea = codeEditor, lineNode = editorLines) {
    updateLineNumbers(textarea, lineNode);
    const highlightNode = textarea.closest(".editor-container")?.querySelector(".editor-highlight");
    syncHighlight(textarea, highlightNode);
    syncLineScroll(textarea, lineNode, highlightNode);
  }

  function renderDraftFeedback() {
    const lesson = getCurrentLesson();
    if (!lesson || !draftStore) return;
    const { message, sources } = draftStore.status(lesson, codeEditor.value);
    const feedback = document.querySelector("#draftFeedback");
    const status = document.querySelector("#draftStatus");
    feedback.hidden = !message;
    if (status.textContent !== message) status.textContent = message;
    document.querySelector("#downloadDrafts").textContent = sources.length > 1 ? "下载各版本" : "下载草稿";
  }

  // Console & Run Feedback
  function setConsole(text, status, severity = "") {
    consoleOutput.textContent = text;
    focusOutput.textContent = text;
    consoleOutput.scrollTop = 0;
    focusOutput.scrollTop = 0;
    setConsoleStatus(status, severity);
  }

  function setConsoleStatus(status, severity = "") {
    const cls = severity ? `run-meta status-${severity}` : "run-meta";
    runMeta.textContent = status;
    focusRunMeta.textContent = status;
    runMeta.className = cls;
    focusRunMeta.className = cls;
  }

  function setRunFeedback(lineNumber) {
    errorLine = Number.isInteger(lineNumber) && lineNumber > 0 ? lineNumber : undefined;
    locateButtons.forEach((btn) => {
      btn.hidden = !errorLine || Boolean(activeRun);
      if (errorLine) btn.textContent = `定位第 ${errorLine} 行`;
    });
    const focusActions = document.querySelector("#focusOutputActions");
    if (focusActions) focusActions.hidden = Boolean(activeRun) || !errorLine;
  }

  function setActiveRun(run) {
    activeRun = run;
    submitTask.disabled = Boolean(run);
    if (focusSubmit) focusSubmit.disabled = Boolean(run);
    formatButtons.forEach((b) => { b.disabled = Boolean(run) || isFormatting; });
    runButtons.forEach((btn) => {
      btn.dataset.running = run ? "true" : "false";
      btn.querySelector("[data-run-label]").textContent = run ? "停止" : btn.id === "runCode" ? "运行代码" : "运行";
    });
    setRunFeedback(errorLine);
  }

  function cancelRun() {
    if (!activeRun) return;
    activeRun.abort();
    setActiveRun(null);
  }

  // Rust Compiler Diagnostics & Error Code Helper
  function parseCompileTime(stderr) {
    const m = String(stderr || "").match(/Finished .*? in ([0-9.]+s)/);
    return m ? m[1] : "";
  }

  function cleanCargoStderr(stderr, keepErrors) {
    const lines = String(stderr || "").split(/\r?\n/);
    const filtered = lines.filter((line) => {
      const t = line.trim();
      if (!t) return true;
      if (/^(Compiling|Finished|Running)\s+/.test(t)) return false;
      if (!keepErrors && /^warning: `playground`/.test(t)) return false;
      return true;
    });
    return filtered.join("\n").trim();
  }

  function findFirstRustErrorLine(stderr, maxUserLines) {
    const matches = [...String(stderr || "").matchAll(/-->\s*src\/main\.rs:(\d+):\d+/g)];
    for (const m of matches) {
      const line = Number(m[1]);
      if (line >= 1 && line <= maxUserLines) return { line, inHarness: false };
    }
    if (matches.length > 0) return { line: undefined, inHarness: true };
    return { line: undefined, inHarness: false };
  }

  function explainRustDiagnostic(stderr, inHarness) {
    if (inHarness) {
      return "测试模块未能匹配你的代码签名：请核对本章任务要求的函数名、结构体/枚举名、参数类型与返回类型是否完全一致。";
    }
    const text = String(stderr || "");
    const rules = [
      [/E0382/, "E0382 所有权已转移：变量在前面已被 Move，若后面仍需使用，可改为传借用 &T 或在需要独立副本时调用 .clone()。"],
      [/E0502/, "E0502 借用冲突：同一作用域内不能同时持有不可变借用与可变借用；先把需要的值算出并结束不可变借用，再修改容器。"],
      [/E0499/, "E0499 重复可变借用：同一值不能同时存在两个 &mut 引用；交换切片元素可用 slice.swap(i, j)。"],
      [/E0596|E0384/, "变量默认不可变：如需修改值或传递 &mut 引用，请在声明处加上 mut（let mut ...）。"],
      [/E0308/, "E0308 类型不匹配：核对函数返回类型，检查函数最后一行是否误加了分号导致返回 ()。"],
      [/E0106/, "E0106 缺少生命周期标注：存在多个引用参数并返回引用时，需标注相同的生命周期参数 'a。"],
      [/E0597|E0515/, "引用存活期不足：不能返回指向函数局部变量的引用，请返回拥有所有权的类型（如 String / Vec）。"],
      [/E0277/, "E0277 未满足 Trait 约束：该类型尚未实现所需操作（如整数与浮点混算需显式 as f64，或缺少 #[derive(...)]）。"],
      [/E0004/, "E0004 match 未穷尽：请补齐所有枚举变体的匹配分支。"],
      [/E0507/, "E0507 无法从借用中移出所有权：对 &T / &mut T 字段可借用、拷贝或使用 std::mem::take / .clone()。"],
      [/E0425/, "E0425 未找到名称：检查变量、函数或模块拼写与作用域，以及是否缺少 use 导入。"]
    ];
    for (const [pattern, hint] of rules) {
      if (pattern.test(text)) return hint;
    }
    return "";
  }

  function buildTestHarness(sourceCode, lesson) {
    const tests = getTestCases(lesson).map((tc) => `
    #[test]
    fn ${tc.id}() {
        ${tc.code}
    }`).join("\n");
    return `${sourceCode.trimEnd()}\n\n#[cfg(test)]\nmod __rust_forge_verify {\n    #[allow(unused_imports)]\n    use super::*;\n${tests}\n}\n`;
  }

  async function callRustPlayground(code, tests, signal) {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    signal.addEventListener("abort", onAbort, { once: true });
    const timeoutId = window.setTimeout(() => controller.abort(), executionTimeoutMs);

    try {
      const response = await fetch(playgroundExecuteUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          channel: "stable",
          mode: "debug",
          edition: rustEdition,
          crateType: "bin",
          tests,
          code
        })
      });
      if (response.status === 429) throw new Error("请求过于频繁，请稍等几秒再试。");
      if (!response.ok) throw new Error(`官方 Rust Playground 请求失败 (HTTP ${response.status})。`);
      return await response.json();
    } catch (err) {
      if (controller.signal.aborted && !signal.aborted) {
        throw new Error("编译或运行超时，请检查是否存在死循环后重试。");
      }
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
      signal.removeEventListener("abort", onAbort);
    }
  }

  async function runMainCode() {
    if (activeRun) return;
    const lesson = getCurrentLesson();
    const sourceCode = codeEditor.value;
    const userLines = sourceCode.split("\n").length;
    const run = new AbortController();
    setRunFeedback();
    setActiveRun(run);
    setConsoleStatus("编译运行中...");

    try {
      const data = await callRustPlayground(sourceCode, false, run.signal);
      if (activeRun !== run) return;
      setActiveRun(null);

      const timeStr = parseCompileTime(data.stderr);
      const suffix = timeStr ? ` · ${timeStr}` : "";

      if (data.success) {
        const cleanedWarn = cleanCargoStderr(data.stderr, false);
        const parts = [];
        if (data.stdout) parts.push(data.stdout.trimEnd());
        if (cleanedWarn) parts.push(`[编译器警告]\n${cleanedWarn}`);
        let out = parts.join("\n\n") || "(程序正常结束，无标准输出)";

        if (lesson.verifyMode === "stdout") {
          const actual = String(data.stdout || "").replace(/\r\n/g, "\n").trim();
          const expected = String(lesson.expectedStdout || "").trim();
          if (actual === expected) {
            setPassedTestCases(lesson, [lesson.testCases[0].id], []);
            out += "\n\n[输出匹配预期 ✓]";
            setConsole(out, `运行成功${suffix}`, "success");
          } else {
            setPassedTestCases(lesson, [], [lesson.testCases[0].id]);
            out += `\n\n[输出未匹配预期]\n预期输出: ${expected}\n实际输出: ${actual || "(空)"}`;
            setConsole(out, `输出未匹配${suffix}`, "warn");
          }
        } else {
          setConsole(out, `运行成功${suffix}`, "success");
        }
      } else {
        const cleanedErr = cleanCargoStderr(data.stderr, true);
        const { line, inHarness } = findFirstRustErrorLine(cleanedErr, userLines);
        setRunFeedback(line);
        const hint = explainRustDiagnostic(cleanedErr, inHarness);
        const parts = [cleanedErr || data.stdout || "编译或运行失败。"];
        if (hint) parts.push(`[诊断提示] ${hint}`);
        const isCompile = /error(?:\[E\d+\])?:/.test(cleanedErr);
        setConsole(parts.join("\n\n"), `${isCompile ? "编译错误" : "运行错误"}${suffix}`, "error");
      }
    } catch (err) {
      if (activeRun !== run) return;
      setConsole(`[网络/执行异常] ${err instanceof Error ? err.message : String(err)}`, "执行失败", "error");
    } finally {
      if (activeRun === run) setActiveRun(null);
    }
  }

  async function submitVerification() {
    if (activeRun) return;
    const lessonIndex = currentLessonIndex;
    const lesson = getCurrentLesson();
    const cases = getTestCases(lesson);
    const sourceCode = codeEditor.value;
    const userLines = sourceCode.split("\n").length;
    const run = new AbortController();
    setRunFeedback();
    setActiveRun(run);
    setConsoleStatus("验证测试中...");

    try {
      const useTestMode = lesson.verifyMode === "test";
      const payloadCode = useTestMode ? buildTestHarness(sourceCode, lesson) : sourceCode;
      const data = await callRustPlayground(payloadCode, useTestMode, run.signal);
      if (activeRun !== run) return;
      setActiveRun(null);

      const timeStr = parseCompileTime(data.stderr);
      const suffix = timeStr ? ` · ${timeStr}` : "";

      if (!useTestMode) {
        if (!data.success) {
          const cleanedErr = cleanCargoStderr(data.stderr, true);
          const { line, inHarness } = findFirstRustErrorLine(cleanedErr, userLines);
          setRunFeedback(line);
          const hint = explainRustDiagnostic(cleanedErr, inHarness);
          setPassedTestCases(lesson, [], cases.map((c) => c.id));
          setConsole([cleanedErr, hint ? `[诊断提示] ${hint}` : ""].filter(Boolean).join("\n\n"), `编译错误${suffix}`, "error");
          return;
        }
        const actual = String(data.stdout || "").replace(/\r\n/g, "\n").trim();
        const expected = String(lesson.expectedStdout || "").trim();
        if (actual === expected) {
          setPassedTestCases(lesson, [cases[0].id], []);
          const prev = completedLessons;
          completedLessons = Math.max(completedLessons, lessonIndex + 1);
          writeStoredProgress();
          renderProgress();
          renderLevels();
          const msg = [`${data.stdout.trimEnd()}`, "", `[验证通过] 1/1 测试全部通过！`];
          if (completedLessons > prev && lessons[completedLessons]) {
            msg.push(`已解锁第 ${completedLessons + 1} 章：${lessons[completedLessons].title}`);
          }
          if (lessons[lessonIndex + 1]) setNextLessonAction(lessonIndex + 1);
          setConsole(msg.join("\n"), `验证通过${suffix}`, "success");
        } else {
          setPassedTestCases(lesson, [], [cases[0].id]);
          setConsole(`预期输出:\n${expected}\n\n实际输出:\n${actual || "(空)"}\n\n[本章提示] ${lesson.hint}`, "未通过", "warn");
        }
        return;
      }

      // Parse cargo test output
      const stdout = String(data.stdout || "");
      const stderr = cleanCargoStderr(data.stderr, true);
      const statusMap = new Map();
      for (const m of stdout.matchAll(/^test __rust_forge_verify::(\w+) \.\.\. (ok|FAILED)$/gm)) {
        statusMap.set(m[1], m[2] === "ok");
      }

      // If no tests ran at all, it was a compile error!
      if (statusMap.size === 0 && !data.success) {
        const { line, inHarness } = findFirstRustErrorLine(stderr, userLines);
        setRunFeedback(line);
        const hint = explainRustDiagnostic(stderr, inHarness);
        setPassedTestCases(lesson, [], []);
        const out = [stderr || "编译失败。"];
        if (hint) out.push(`[诊断提示] ${hint}`);
        setConsole(out.join("\n\n"), `编译错误${suffix}`, "error");
        return;
      }

      const passed = [];
      const failed = [];
      const reportLines = [`[#[test] 验证结果 · ${cases.length} 项用例]`];
      for (const tc of cases) {
        const ok = statusMap.get(tc.id) === true;
        if (ok) {
          passed.push(tc.id);
          reportLines.push(`  ✓ ${tc.title}`);
        } else {
          failed.push(tc.id);
          reportLines.push(`  ✗ ${tc.title}`);
        }
      }

      setPassedTestCases(lesson, passed, failed);

      if (passed.length === cases.length) {
        const prev = completedLessons;
        completedLessons = Math.max(completedLessons, lessonIndex + 1);
        writeStoredProgress();
        renderProgress();
        renderLevels();
        reportLines.push("", `全部 ${cases.length}/${cases.length} 项 #[test] 断言通过！`);
        if (completedLessons > prev && lessons[completedLessons]) {
          reportLines.push(`已解锁第 ${completedLessons + 1} 章：${lessons[completedLessons].title}`);
        } else if (completedLessons >= totalLessons) {
          reportLines.push("恭喜完成全部 28 章 Rust 锻造课程！");
        }
        if (lessons[lessonIndex + 1]) setNextLessonAction(lessonIndex + 1);
        setConsole(reportLines.join("\n"), `全部通过${suffix}`, "success");
      } else {
        // Extract failure assertion details
        const failIdx = stdout.indexOf("failures:");
        const detailBlock = failIdx >= 0 ? stdout.slice(failIdx).trim() : "";
        if (detailBlock) reportLines.push("", detailBlock);
        reportLines.push("", `[本章提示] ${lesson.hint}`);
        setConsole(reportLines.join("\n"), `${passed.length}/${cases.length} 通过${suffix}`, "warn");
      }
    } catch (err) {
      if (activeRun !== run) return;
      setConsole(`[执行异常] ${err instanceof Error ? err.message : String(err)}`, "执行失败", "error");
    } finally {
      if (activeRun === run) setActiveRun(null);
    }
  }

  // One-click rustfmt
  async function formatCurrentCode() {
    if (isFormatting || activeRun) return;
    const original = codeEditor.value;
    if (!original.trim()) return;
    isFormatting = true;
    formatButtons.forEach((b) => {
      b.disabled = true;
      const lbl = b.querySelector("[data-format-label]");
      if (lbl) lbl.textContent = "格式化中";
    });

    try {
      const resp = await fetch(playgroundFormatUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: original, edition: rustEdition })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (data.success && typeof data.code === "string") {
        if (data.code !== original) {
          const prevPos = codeEditor.selectionStart;
          editRange(codeEditor, 0, original.length, data.code, Math.min(prevPos, data.code.length));
          handleEditorInput();
        }
        formatButtons.forEach((b) => {
          b.classList.add("is-formatted");
          const lbl = b.querySelector("[data-format-label]");
          if (lbl) lbl.textContent = "已格式化";
        });
        window.setTimeout(() => {
          formatButtons.forEach((b) => {
            b.classList.remove("is-formatted");
            const lbl = b.querySelector("[data-format-label]");
            if (lbl) lbl.textContent = "格式化";
          });
        }, 1400);
      } else {
        setConsoleStatus("代码存在语法错误，无法格式化", "warn");
        formatButtons.forEach((b) => {
          const lbl = b.querySelector("[data-format-label]");
          if (lbl) lbl.textContent = "格式化";
        });
      }
    } catch {
      setConsoleStatus("rustfmt 服务暂不可用", "warn");
      formatButtons.forEach((b) => {
        const lbl = b.querySelector("[data-format-label]");
        if (lbl) lbl.textContent = "格式化";
      });
    } finally {
      isFormatting = false;
      formatButtons.forEach((b) => { b.disabled = Boolean(activeRun); });
    }
  }

  // Navigation & Lesson Loading
  function loadLesson(index) {
    if (!lessons[index] || isLessonLocked(index)) return;
    cancelRun();
    currentLessonIndex = index;
    const lesson = getCurrentLesson();
    const source = draftStore.load(lesson);
    try { localStorage.setItem(lastLessonStorageKey, String(lesson.id)); } catch {}

    if (codeEditor.value !== source) codeEditor.value = source;
    codeEditor.scrollTop = 0;
    codeEditor.scrollLeft = 0;
    syncEditorChrome(codeEditor, editorLines);
    lessonColumn.scrollTop = 0;
    practiceColumn.scrollTop = 0;

    if (focusLessonTitle) focusLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;
    if (answerLessonTitle) answerLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;

    renderLevels();
    if (!catalogToggle.offsetWidth) {
      levelList.querySelector(".level-item.is-active")?.scrollIntoView({ block: "nearest" });
    }
    renderLessonContent(lesson, index);
    renderAnswerContent(lesson);
    renderTestCases(lesson);
    setRunFeedback();
    setConsole("", source !== (lesson.starterCode ?? "") ? "草稿已恢复" : "等待运行");
    renderDraftFeedback();
    setAnswerDrawer(false);
    setNextLessonAction(index < completedLessons ? index + 1 : -1);
    syncAnswerDrawerBounds();
    updateResetButtonState();
    updateChapterResetState(lesson);
  }

  // Answer Drawer
  function syncAnswerDrawerBounds() {
    if (!lessonColumn || !practiceColumn) return;
    const sidebar = courseNav && courseNav.offsetWidth > 0 ? courseNav.getBoundingClientRect() : null;
    const lessonRect = lessonColumn.getBoundingClientRect();
    const practiceRect = practiceColumn.getBoundingClientRect();
    const leftEdge = sidebar ? Math.min(sidebar.left, lessonRect.left) : lessonRect.left;
    const left = Math.max(10, leftEdge);
    const safeRight = Math.min(lessonRect.right, practiceRect.left - 10);
    const right = Math.max(10, window.innerWidth - safeRight);
    document.documentElement.style.setProperty("--answer-drawer-left", `${left}px`);
    document.documentElement.style.setProperty("--answer-drawer-right", `${right}px`);
  }

  function setAnswerDrawer(open) {
    if (open) syncAnswerDrawerBounds();
    answerDrawer.classList.toggle("is-open", open);
    document.body.classList.toggle("is-answer-open", open);
    answerDrawer.setAttribute("aria-hidden", open ? "false" : "true");
    answerDrawer.inert = !open;
    showAnswer.classList.toggle("is-active", open);
    showAnswer.setAttribute("aria-pressed", open ? "true" : "false");
    showAnswer.innerHTML = open ? `${iconCloseSvg}<span>隐藏答案</span>` : `${iconBookOpenSvg}<span>查看答案</span>`;
  }

  // Collapsible Sidebar Rail (zero Frame-0 jitter)
  function setRailCollapsed(collapsed, { persist = true, animate = true } = {}) {
    const root = document.documentElement;
    if (animate) {
      root.classList.add("is-rail-animating");
      void studyGrid.offsetWidth;
      window.clearTimeout(railAnimTimer);
      railAnimTimer = window.setTimeout(() => {
        root.classList.remove("is-rail-animating");
        syncAnswerDrawerBounds();
      }, 320);
    }
    if (collapsed) root.dataset.rail = "collapsed";
    else delete root.dataset.rail;
    if (courseNav) courseNav.inert = collapsed;
    if (railToggle) {
      const label = collapsed ? "展开课程目录" : "收起课程目录";
      railToggle.setAttribute("aria-expanded", String(!collapsed));
      railToggle.setAttribute("aria-label", label);
      railToggle.title = label;
    }
    if (persist) {
      try { localStorage.setItem(railStorageKey, collapsed ? "collapsed" : "expanded"); } catch {}
    }
    if (!animate) syncAnswerDrawerBounds();
  }

  // Focus Mode (<dialog> with symmetric open/close)
  function isFocusOpen() {
    return Boolean(focusModal && focusModal.matches(":modal"));
  }

  function setFocusMode(open, { immediate = false } = {}) {
    if (!focusModal || typeof focusModal.showModal !== "function") return;
    if (open) {
      window.clearTimeout(focusCloseTimer);
      focusModal.classList.remove("is-closing");
      if (isFocusOpen()) return;
      focusOpener = document.activeElement;
      setAnswerDrawer(false);
      focusModal.removeAttribute("open");
      focusModal.showModal();
      document.body.classList.add("is-focus-open");
      focusCode.setAttribute("aria-expanded", "true");
      syncEditorChrome(codeEditor, editorLines);
      codeEditor.focus({ preventScroll: true });
      return;
    }
    if (!isFocusOpen()) return;
    document.body.classList.remove("is-focus-open");
    focusCode.setAttribute("aria-expanded", "false");
    const finalize = () => {
      focusModal.classList.remove("is-closing");
      if (focusModal.matches(":modal")) focusModal.close();
      focusModal.setAttribute("open", "");
      syncEditorChrome(codeEditor, editorLines);
      if (focusOpener && typeof focusOpener.focus === "function") {
        focusOpener.focus({ preventScroll: true });
      }
      focusOpener = null;
    };
    if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finalize();
    } else {
      focusModal.classList.add("is-closing");
      window.clearTimeout(focusCloseTimer);
      focusCloseTimer = window.setTimeout(finalize, 130);
    }
  }

  // Apple Sheets (Cheatsheet & Confirm)
  function renderCheatsheet(category = activeCheatsheetCat) {
    activeCheatsheetCat = category;
    cheatsheetTabs.querySelectorAll(".cheat-tab").forEach((tab) => {
      const sel = tab.dataset.cat === category;
      tab.classList.toggle("is-active", sel);
      tab.setAttribute("aria-selected", String(sel));
    });
    const items = category === "all"
      ? RUST_CHEATSHEET
      : RUST_CHEATSHEET.filter((i) => i.cat === category);
    cheatsheetGrid.innerHTML = items.map((item, idx) => `
      <section class="cheat-card" data-cheat-index="${idx}">
        <div class="cheat-card-top">
          <div class="cheat-card-meta">
            <strong class="cheat-card-title">${escapeHtml(item.title)}</strong>
            <span class="cheat-card-tag">${escapeHtml(item.tag)}</span>
          </div>
          <button class="cheat-copy-btn" type="button" aria-label="复制 ${escapeHtml(item.title)} 代码">复制</button>
        </div>
        <pre><code>${highlightRust(item.code)}</code></pre>
        ${item.note ? `<p class="cheat-card-note">${inlineCode(item.note)}</p>` : ""}
      </section>
    `).join("");
    if (cheatsheetBody) cheatsheetBody.scrollTop = 0;
  }

  function openSheet(modal, opener) {
    if (!modal) return;
    if (activeSheet && activeSheet !== modal) closeSheet(activeSheet, { restoreFocus: false });
    activeSheet = modal;
    sheetOpener = opener || document.activeElement;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    void modal.offsetWidth;
    modal.classList.add("is-open");
    document.body.classList.add("is-sheet-open");
    modal.querySelector("button, [tabindex]")?.focus({ preventScroll: true });
  }

  function closeSheet(modal, { restoreFocus = true } = {}) {
    if (!modal || modal.hidden) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (activeSheet === modal) activeSheet = null;
    if (!activeSheet) document.body.classList.remove("is-sheet-open");
    const opener = sheetOpener;
    if (activeSheet === null) sheetOpener = null;
    const finish = () => { if (!modal.classList.contains("is-open")) modal.hidden = true; };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else window.setTimeout(finish, 170);
    if (restoreFocus && opener && typeof opener.focus === "function") {
      opener.focus({ preventScroll: true });
    }
  }

  function openConfirmSheet({ title, description, confirmLabel, onConfirm, opener }) {
    confirmModalTitle.textContent = title;
    confirmModalDesc.textContent = description;
    btnConfirmAction.textContent = confirmLabel;
    confirmActionHandler = onConfirm;
    openSheet(confirmModal, opener);
  }

  // Theme Toggle (with View Transitions)
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(themeStorageKey, theme);
      localStorage.setItem("pursuing-coding.theme", theme);
    } catch {}
    const meta = document.querySelector("#themeColor");
    if (meta) meta.content = theme === "dark" ? "#0c0a12" : "#fbf3f3";
    themeToggle.title = theme === "dark" ? "切换到浅色模式" : "切换到深色模式";
    themeToggle.setAttribute("aria-label", themeToggle.title);
  }

  function toggleThemeSmoothly(nextTheme) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setTheme(nextTheme); return; }
    const root = document.documentElement;
    if (typeof document.startViewTransition === "function") {
      root.classList.add("is-theme-switching");
      document.startViewTransition(() => setTheme(nextTheme)).finished.finally(() => {
        root.classList.remove("is-theme-switching");
      });
      return;
    }
    root.classList.add("is-theme-fading");
    setTheme(nextTheme);
    window.setTimeout(() => root.classList.remove("is-theme-fading"), 240);
  }

  // Editor Editing Helpers (undo-safe)
  const indent = "    ";
  function editRange(textarea, start, end, replacement, selStart, selEnd = selStart, dir = "none") {
    textarea.focus();
    textarea.setSelectionRange(start, end);
    const edited = replacement ? document.execCommand("insertText", false, replacement) : document.execCommand("delete");
    if (!edited) {
      textarea.setRangeText(replacement, start, end);
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }
    textarea.setSelectionRange(selStart, selEnd, dir);
  }

  function lineStartAt(value, offset) {
    return offset ? value.lastIndexOf("\n", offset - 1) + 1 : 0;
  }

  function jumpToEditorLine(line) {
    const lines = codeEditor.value.split("\n");
    const clamped = Math.max(1, Math.min(lines.length, line));
    let offset = 0;
    for (let i = 0; i < clamped - 1; i++) offset += lines[i].length + 1;
    codeEditor.focus();
    codeEditor.setSelectionRange(offset, offset + lines[clamped - 1].length);
    const lineHeight = parseFloat(getComputedStyle(codeEditor).lineHeight) || 22;
    codeEditor.scrollTop = Math.max(0, (clamped - 3) * lineHeight);
    syncLineScroll(codeEditor, editorLines);
  }

  function handleEditorInput() {
    const lesson = getCurrentLesson();
    syncEditorChrome(codeEditor, editorLines);
    if (lesson) {
      draftStore.update(lesson, codeEditor.value);
      renderDraftFeedback();
      updateChapterResetState(lesson);
      updateResetButtonState();
    }
  }

  function handleEditorKeydown(event) {
    if (event.isComposing) return;
    const mod = event.metaKey || event.ctrlKey;

    if (mod && event.key === "Enter") {
      event.preventDefault();
      if (event.shiftKey) submitVerification();
      else runMainCode();
      return;
    }

    if (mod && event.key === "/") {
      event.preventDefault();
      const { value, selectionStart: start, selectionEnd: end } = codeEditor;
      const blockStart = lineStartAt(value, start);
      const blockEndIdx = value.indexOf("\n", end);
      const blockEnd = blockEndIdx < 0 ? value.length : blockEndIdx;
      const lines = value.slice(blockStart, blockEnd).split("\n");
      const allCommented = lines.every((l) => !l.trim() || /^\s*\/\//.test(l));
      const updated = lines.map((l) => {
        if (!l.trim()) return l;
        return allCommented ? l.replace(/^(\s*)\/\/\s?/, "$1") : l.replace(/^(\s*)/, "$1// ");
      }).join("\n");
      editRange(codeEditor, blockStart, blockEnd, updated, blockStart, blockStart + updated.length);
      handleEditorInput();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const { value, selectionStart: start, selectionEnd: end } = codeEditor;
      if (!event.shiftKey && start === end) {
        editRange(codeEditor, start, end, indent, start + indent.length);
      } else {
        const blockStart = lineStartAt(value, start);
        const blockEndIdx = value.indexOf("\n", end);
        const blockEnd = blockEndIdx < 0 ? value.length : blockEndIdx;
        const lines = value.slice(blockStart, blockEnd).split("\n");
        const updated = lines.map((l) => event.shiftKey ? l.replace(/^ {1,4}/, "") : indent + l).join("\n");
        editRange(codeEditor, blockStart, blockEnd, updated, blockStart, blockStart + updated.length);
      }
      handleEditorInput();
      return;
    }

    if (event.key === "Enter") {
      const { value, selectionStart: start, selectionEnd: end } = codeEditor;
      if (start === end) {
        const ls = lineStartAt(value, start);
        const baseIndent = (value.slice(ls, start).match(/^[ \t]*/) || [""])[0];
        const prev = value[start - 1];
        const next = value[start];
        if (prev === "{" && next === "}") {
          event.preventDefault();
          const insert = `\n${baseIndent}${indent}\n${baseIndent}`;
          editRange(codeEditor, start, end, insert, start + 1 + baseIndent.length + indent.length);
          handleEditorInput();
          return;
        }
        if (prev === "{" || prev === "(" || prev === "[") {
          event.preventDefault();
          const insert = `\n${baseIndent}${indent}`;
          editRange(codeEditor, start, end, insert, start + insert.length);
          handleEditorInput();
          return;
        }
        if (baseIndent) {
          event.preventDefault();
          const insert = `\n${baseIndent}`;
          editRange(codeEditor, start, end, insert, start + insert.length);
          handleEditorInput();
          return;
        }
      }
    }

    // Smart pairs for Rust (intentionally omits single-quote ' so lifetimes like 'a type smoothly!)
    const pairs = { "{": "}", "(": ")", "[": "]", '"': '"' };
    if (!mod && !event.altKey && pairs[event.key]) {
      const { value, selectionStart: start, selectionEnd: end } = codeEditor;
      const close = pairs[event.key];
      if (event.key === '"' && start === end && value[start] === '"') {
        event.preventDefault();
        codeEditor.setSelectionRange(start + 1, start + 1);
        return;
      }
      if (start !== end) {
        event.preventDefault();
        const selected = value.slice(start, end);
        editRange(codeEditor, start, end, `${event.key}${selected}${close}`, start + 1, end + 1);
        handleEditorInput();
        return;
      }
      const next = value[start] || "";
      if (!next || /[\s)\]},;.]/.test(next)) {
        event.preventDefault();
        editRange(codeEditor, start, end, `${event.key}${close}`, start + 1);
        handleEditorInput();
        return;
      }
    }
  }

  function initFocusModality() {
    const root = document.documentElement;
    const keys = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Escape", "F6"]);
    document.addEventListener("keydown", (e) => { if (keys.has(e.key)) root.classList.add("is-keyboard-nav"); }, true);
    document.addEventListener("pointerdown", () => { root.classList.remove("is-keyboard-nav"); }, true);
  }

  // Event Wiring
  function bindEvents() {
    levelList.addEventListener("click", (e) => {
      const btn = e.target.closest(".level-item[data-lesson-index]");
      if (!btn || btn.disabled) return;
      loadLesson(Number(btn.dataset.lessonIndex));
      studyGrid.classList.remove("catalog-open");
      catalogToggle.setAttribute("aria-expanded", "false");
    });

    courseNav.addEventListener("scroll", scheduleStickyStageSync, { passive: true });

    testCaseList.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-test-case-id]");
      if (!btn) return;
      const lesson = getCurrentLesson();
      selectedTestCaseIdByLessonId[getLessonKey(lesson)] = btn.dataset.testCaseId;
      renderTestCases(lesson);
    });

    lessonArticle.addEventListener("click", async (e) => {
      const btn = e.target.closest(".copy-snippet-btn");
      if (!btn) return;
      const codeEl = btn.closest(".code-example")?.querySelector("pre code");
      if (codeEl && await copyToClipboard(codeEl.textContent)) attachCopyButtonFeedback(btn, "复制");
    });

    cheatsheetGrid.addEventListener("click", async (e) => {
      const btn = e.target.closest(".cheat-copy-btn");
      if (!btn) return;
      const codeEl = btn.closest(".cheat-card")?.querySelector("pre code");
      if (codeEl && await copyToClipboard(codeEl.textContent)) attachCopyButtonFeedback(btn, "复制");
    });

    cheatsheetTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".cheat-tab[data-cat]");
      if (tab) renderCheatsheet(tab.dataset.cat);
    });

    codeEditor.addEventListener("input", handleEditorInput);
    codeEditor.addEventListener("keydown", handleEditorKeydown);
    codeEditor.addEventListener("scroll", () => syncLineScroll(codeEditor, editorLines));
    codeEditor.addEventListener("compositionstart", () => {
      codeEditor.closest(".editor-container")?.classList.add("is-composing");
    });
    codeEditor.addEventListener("compositionend", () => {
      codeEditor.closest(".editor-container")?.classList.remove("is-composing");
      syncEditorChrome(codeEditor, editorLines);
    });

    runButtons.forEach((btn) => btn.addEventListener("click", () => {
      if (activeRun) { cancelRun(); setConsoleStatus("已停止等待"); }
      else runMainCode();
    }));

    formatButtons.forEach((btn) => btn.addEventListener("click", formatCurrentCode));
    submitTask.addEventListener("click", submitVerification);
    focusSubmit?.addEventListener("click", submitVerification);

    nextLessonButton.addEventListener("click", () => {
      const idx = Number(nextLessonButton.dataset.lessonIndex);
      if (Number.isInteger(idx) && lessons[idx]) loadLesson(idx);
    });

    locateButtons.forEach((btn) => btn.addEventListener("click", () => {
      if (errorLine) jumpToEditorLine(errorLine);
    }));

    document.querySelector("#clearConsole").addEventListener("click", () => {
      setRunFeedback();
      setConsole("", "已清空");
    });

    document.querySelector("#downloadCode").addEventListener("click", () => {
      const lesson = getCurrentLesson();
      const name = `chapter-${String(lesson.id).padStart(2, "0")}.rs`;
      const blob = new Blob([codeEditor.value], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.querySelector("#downloadDrafts").addEventListener("click", () => {
      const lesson = getCurrentLesson();
      const { sources } = draftStore.status(lesson, codeEditor.value);
      const content = sources.map((s, i) => `// === Version ${i + 1} ===\n${s}`).join("\n\n");
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `chapter-${String(lesson.id).padStart(2, "0")}-drafts.rs`;
      a.click();
      URL.revokeObjectURL(url);
    });

    railToggle.addEventListener("click", () => {
      setRailCollapsed(document.documentElement.dataset.rail !== "collapsed");
    });

    catalogToggle.addEventListener("click", () => {
      const open = studyGrid.classList.toggle("catalog-open");
      catalogToggle.setAttribute("aria-expanded", String(open));
    });

    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.dataset.theme === "dark";
      toggleThemeSmoothly(isDark ? "light" : "dark");
    });

    showAnswer.addEventListener("click", () => {
      setAnswerDrawer(!answerDrawer.classList.contains("is-open"));
    });
    closeAnswer.addEventListener("click", () => setAnswerDrawer(false));

    copyAnswerBtn.addEventListener("click", async () => {
      const code = getCurrentLesson()?.answerCode || "";
      if (await copyToClipboard(code)) attachCopyButtonFeedback(copyAnswerBtn, "复制代码");
    });

    applyAnswerBtn.addEventListener("click", () => {
      const code = getCurrentLesson()?.answerCode || "";
      editRange(codeEditor, 0, codeEditor.value.length, code, 0);
      handleEditorInput();
      setAnswerDrawer(false);
      setConsoleStatus("已填入参考实现");
    });

    focusCode.addEventListener("click", () => setFocusMode(!isFocusOpen()));
    document.querySelector("#closeFocus").addEventListener("click", () => setFocusMode(false));
    focusModal.addEventListener("cancel", (e) => { e.preventDefault(); setFocusMode(false); });
    focusModal.addEventListener("click", (e) => { if (e.target === focusModal) setFocusMode(false); });

    btnCheatsheet.addEventListener("click", () => {
      renderCheatsheet(activeCheatsheetCat);
      openSheet(cheatsheetModal, btnCheatsheet);
    });
    btnCloseCheatsheet.addEventListener("click", () => closeSheet(cheatsheetModal));
    cheatsheetModal.addEventListener("click", (e) => { if (e.target === cheatsheetModal) closeSheet(cheatsheetModal); });

    resetChapter.addEventListener("click", () => {
      const lesson = getCurrentLesson();
      openConfirmSheet({
        title: "重置本章代码",
        description: `将第 ${currentLessonIndex + 1} 章的编辑器恢复为初始模板？当前修改会被覆盖。`,
        confirmLabel: "重置代码",
        opener: resetChapter,
        onConfirm: () => {
          cancelRun();
          const starter = lesson.starterCode ?? "";
          codeEditor.value = starter;
          syncEditorChrome(codeEditor, editorLines);
          draftStore.update(lesson, starter);
          setPassedTestCases(lesson, [], []);
          setRunFeedback();
          setConsole("", "已恢复初始代码");
          renderDraftFeedback();
          updateChapterResetState(lesson);
        }
      });
    });

    resetProgress.addEventListener("click", () => {
      openConfirmSheet({
        title: "重置全部学习进度",
        description: "将清空全部 28 章的通关记录与代码草稿，从第 1 章重新开始。",
        confirmLabel: "全部重置",
        opener: resetProgress,
        onConfirm: () => {
          if (isFocusOpen()) setFocusMode(false, { immediate: true });
          const nextEpoch = crypto.randomUUID?.() ?? String(Date.now());
          progressResetId = nextEpoch;
          try { localStorage.setItem(resetStorageKey, nextEpoch); } catch {}
          draftStore.reset(nextEpoch);
          passedTestCaseIdsByLessonId = {};
          failedTestCaseIdsByLessonId = {};
          selectedTestCaseIdByLessonId = {};
          completedLessons = 0;
          writeStoredProgress();
          renderProgress();
          loadLesson(0);
          setConsole("已清除全部草稿与学习进度。", "已重置");
        }
      });
    });

    btnCloseConfirm.addEventListener("click", () => closeSheet(confirmModal));
    btnCancelConfirm.addEventListener("click", () => closeSheet(confirmModal));
    confirmModal.addEventListener("click", (e) => { if (e.target === confirmModal) closeSheet(confirmModal); });
    btnConfirmAction.addEventListener("click", () => {
      const handler = confirmActionHandler;
      confirmActionHandler = null;
      closeSheet(confirmModal);
      handler?.();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (activeSheet) { e.preventDefault(); closeSheet(activeSheet); return; }
        if (answerDrawer.classList.contains("is-open")) { e.preventDefault(); setAnswerDrawer(false); return; }
      }
      if (e.key === "Tab" && activeSheet) {
        const focusables = [...activeSheet.querySelectorAll("button:not([disabled]), [tabindex]:not([tabindex='-1'])")];
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    });

    window.addEventListener("resize", () => {
      syncAnswerDrawerBounds();
      syncLineScroll(codeEditor, editorLines);
    });
  }

  // Bootstrap
  function init() {
    initFocusModality();
    readStoredProgress();
    draftStore = RustDrafts.create(lessons, progressResetId, renderDraftFeedback);

    const isDark = document.documentElement.dataset.theme === "dark";
    setTheme(isDark ? "dark" : "light");
    if (document.documentElement.dataset.rail === "collapsed") {
      setRailCollapsed(true, { persist: false, animate: false });
    }

    if (typeof EditorCaret !== "undefined") {
      EditorCaret.attach(codeEditor, document.querySelector("#editorHighlight"));
    }

    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const shortcuts = document.querySelector("#footerShortcuts");
    if (shortcuts && !isMac) {
      shortcuts.textContent = "Ctrl+Enter 运行 · Ctrl+Shift+Enter 提交 · Ctrl+/ 注释";
    }

    renderProgress();
    bindEvents();

    let startIndex = 0;
    try {
      const lastId = Number(localStorage.getItem(lastLessonStorageKey));
      const found = lessons.findIndex((l) => l.id === lastId);
      if (found >= 0 && !isLessonLocked(found)) startIndex = found;
    } catch {}

    loadLesson(startIndex);
  }

  init();
})();
