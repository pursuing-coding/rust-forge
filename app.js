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

  const progressStorageKey = "rust-forge-progress-v2";
  const resetStorageKey = "rust-forge-reset-v1";
  const themeStorageKey = "rust-forge-theme";
  const lastLessonStorageKey = "rust-forge-last-lesson";
  const splitStorageKey = "rust-forge-split";
  const sandboxStorageKey = "rust-forge-sandbox-code";

  const playgroundExecuteUrl = "https://play.rust-lang.org/execute";
  const playgroundFormatUrl = "https://play.rust-lang.org/format";
  const playgroundClippyUrl = "https://play.rust-lang.org/clippy";
  const rustEdition = "2024";
  const executionTimeoutMs = 45_000;

  const defaultSources = [
    { title: "The Rust Programming Language", url: "https://doc.rust-lang.org/book/" },
    { title: "Rust Standard Library Docs", url: "https://doc.rust-lang.org/std/" }
  ];

  const SANDBOX_TEMPLATES = [
    {
      id: "ownership",
      label: "所有权与借用",
      code: `fn inspect(label: &str, data: &[i32]) {
    println!("{label}: {data:?} (len={})", data.len());
}

fn boost(data: &mut [i32], delta: i32) {
    for x in data.iter_mut() {
        *x += delta;
    }
}

fn main() {
    let mut scores = vec![72, 85, 91];
    inspect("原始分数", &scores);
    boost(&mut scores, 5);
    inspect("加分之后", &scores);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn boost_updates_in_place() {
        let mut xs = vec![10, 20];
        boost(&mut xs, 3);
        assert_eq!(xs, vec![13, 23]);
    }
}
`
    },
    {
      id: "state_machine",
      label: "枚举状态机",
      code: `#[derive(Debug, PartialEq)]
enum OrderState {
    Draft,
    Paid { amount: u32 },
    Shipped { tracking: String },
}

impl OrderState {
    fn pay(self, amount: u32) -> Result<Self, &'static str> {
        match self {
            Self::Draft if amount > 0 => Ok(Self::Paid { amount }),
            Self::Draft => Err("金额必须大于 0"),
            _ => Err("当前状态不可重复支付"),
        }
    }

    fn ship(self, code: &str) -> Result<Self, &'static str> {
        match self {
            Self::Paid { .. } => Ok(Self::Shipped { tracking: code.to_string() }),
            _ => Err("仅已支付订单可发货"),
        }
    }
}

fn main() -> Result<(), &'static str> {
    let order = OrderState::Draft.pay(199)?.ship("RF-2026-001")?;
    println!("订单状态: {order:?}");
    Ok(())
}
`
    },
    {
      id: "trait_poly",
      label: "Trait 与泛型",
      code: `trait Summarizable {
    fn title(&self) -> &str;
    fn summary(&self) -> String {
        format!("[摘要] {}", self.title())
    }
}

struct Article { title: String, words: usize }
struct Release { version: String }

impl Summarizable for Article {
    fn title(&self) -> &str { &self.title }
    fn summary(&self) -> String { format!("{}（{} 字）", self.title, self.words) }
}

impl Summarizable for Release {
    fn title(&self) -> &str { &self.version }
}

// 静态分发（编译期单态化）
fn print_one(item: &impl Summarizable) {
    println!("static  => {}", item.summary());
}

// 动态分发（异构切片多态）
fn print_all(items: &[&dyn Summarizable]) {
    for item in items {
        println!("dynamic => {}", item.summary());
    }
}

fn main() {
    let a = Article { title: "Rust 所有权指南".into(), words: 3200 };
    let r = Release { version: "Rust Forge v2.0".into() };
    print_one(&a);
    print_all(&[&a, &r]);
}
`
    },
    {
      id: "iterators",
      label: "迭代器管线",
      code: `use std::collections::BTreeMap;

fn main() {
    let raw = ["rust:95", "go:88", "rust:100", "invalid", "c++:90"];
    let mut totals: BTreeMap<&str, (u32, u32)> = BTreeMap::new();

    for (lang, score) in raw
        .iter()
        .filter_map(|s| s.split_once(':'))
        .filter_map(|(k, v)| v.parse::<u32>().ok().map(|n| (k, n)))
    {
        let entry = totals.entry(lang).or_insert((0, 0));
        entry.0 += score;
        entry.1 += 1;
    }

    for (lang, (sum, count)) in &totals {
        println!("{lang:<6} avg = {:.1}", f64::from(*sum) / f64::from(*count));
    }
}
`
    },
    {
      id: "smart_ptr",
      label: "Rc<RefCell>",
      code: `use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let shared_log = Rc::new(RefCell::new(Vec::<String>::new()));
    let worker_a = Rc::clone(&shared_log);
    let worker_b = Rc::clone(&shared_log);

    worker_a.borrow_mut().push(String::from("worker A connected"));
    worker_b.borrow_mut().push(String::from("worker B committed"));

    println!("strong count = {}", Rc::strong_count(&shared_log));
    println!("entries = {:?}", shared_log.borrow());
}
`
    },
    {
      id: "concurrency",
      label: "多线程 mpsc",
      code: `use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let jobs = vec![vec![1, 2, 3, 4], vec![10, 20, 30], vec![100, 200]];

    for (idx, chunk) in jobs.into_iter().enumerate() {
        let sender = tx.clone();
        thread::spawn(move || {
            let subtotal: i32 = chunk.into_iter().sum();
            sender.send((idx, subtotal)).unwrap();
        });
    }
    drop(tx);

    let mut total = 0;
    for (idx, subtotal) in rx {
        println!("worker #{idx} => {subtotal}");
        total += subtotal;
    }
    println!("grand total = {total}");
}
`
    },
    {
      id: "blank",
      label: "空白模板",
      code: `fn main() {
    println!("Hello from Rust Forge!");
}
`
    }
  ];

  const RUST_CHEATSHEET = [
    // === 基础（3）===
    {
      cat: "basics",
      tag: "let / mut",
      chapter: "Ch 02",
      title: "变量绑定、可变性、遮蔽与常量",
      code: [
        "const TAX: f64 = 0.08;           // 编译期常量，必须标类型",
        "let mut count: u32 = 1;          // 显式可变绑定",
        "count += 2;",
        'let raw = " 42 ".trim();         // 遮蔽可转换类型并恢复不可变',
        "let raw: u32 = raw.parse().unwrap();",
        "let total = (count as f64) * (1.0 + TAX);"
      ].join("\n"),
      note: "Rust 拒绝隐式数值转换，混算请显式写 `as f64` 或无损 `f64::from(x)`。"
    },
    {
      cat: "basics",
      tag: "if / for / fn",
      chapter: "Ch 04–05",
      title: "表达式控制流、区间循环与尾返回",
      code: [
        'let tag = if score >= 60 { "pass" } else { "fail" };',
        "let ok = (0..=100).contains(&score); // 闭区间判断",
        "for i in 1..=5 { total += i; }       // ..= 包含右端点",
        "fn double(n: i32) -> i32 {",
        "    if n <= 0 { return 0; }          // 守卫提前 return",
        "    n * 2                            // 末行无分号即返回",
        "}"
      ].join("\n"),
      note: "函数末行多加分号会让块退化为单元类型 `()`，立即触发 `E0308`。"
    },
    {
      cat: "basics",
      tag: "derive / fmt",
      chapter: "Ch 01 / 11",
      title: "常用派生宏与格式化占位符",
      code: [
        "#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]",
        "struct Point { x: i32, y: i32 }",
        "let p = Point { x: 3, y: 4 };",
        'println!("{p:?}");        // 单行 Debug: Point { x: 3, y: 4 }',
        'println!("{p:#?}");       // 缩进美化 Debug',
        'println!("{:.2}", 3.1415); // 保留两位小数: 3.14'
      ].join("\n"),
      note: "仅含栈标量的结构体可派生 `Copy`；包含 `String` / `Vec` 时派生 `Clone`。"
    },

    // === 所有权与切片（4）===
    {
      cat: "ownership",
      tag: "Move / Copy",
      chapter: "Ch 06",
      title: "所有权转移、Copy 标量与显式克隆",
      code: [
        'let s1 = String::from("rust");',
        "let s2 = s1;            // Move：堆头移交 s2，s1 失效 (E0382)",
        "let s3 = s2.clone();    // 显式深拷贝独立堆缓冲区",
        "let a = 10; let b = a;  // i32 实现 Copy，a 与 b 均有效"
      ].join("\n"),
      note: "只读场景优先传借用 `&T`，避免为了绕过编译器到处 `.clone()`。"
    },
    {
      cat: "ownership",
      tag: "&T / &mut T",
      chapter: "Ch 07",
      title: "不可变借用与独占可变借用",
      code: [
        "fn sum(nums: &[i32]) -> i32 { nums.iter().sum() }",
        "fn clamp_all(nums: &mut [i32]) {",
        "    for n in nums.iter_mut() {",
        "        *n = (*n).clamp(0, 100); // *n 解引用写入原槽位",
        "    }",
        "}"
      ].join("\n"),
      note: "同一时刻「任意多个 `&T`」与「唯一一个 `&mut T`」互斥（共享不可变，可变不共享）。"
    },
    {
      cat: "ownership",
      tag: "NLL / swap",
      chapter: "Ch 09",
      title: "借用冲突化解（NLL 与切片交换）",
      code: [
        "// 先算出独立值结束读借用，再修改 Vec（化解 E0502）",
        'let info = format!("n={}, first={}", v.len(), v[0]);',
        "v.push(info);",
        "// 切片内安全交换两处元素（避免同时借两个 &mut 报 E0499）",
        "if a.len() >= 2 { let last = a.len() - 1; a.swap(0, last); }"
      ].join("\n"),
      note: "现代 Rust 的 NLL 在引用「最后一次使用」处立即释放借用，不必等到 `}`。"
    },
    {
      cat: "ownership",
      tag: "&str / UTF-8",
      chapter: "Ch 08 / 10",
      title: "零拷贝切片与 UTF-8 安全文本操作",
      code: [
        'let raw = "  (Rust-2024!)  ";',
        "let clean = raw.trim().trim_matches(|c: char| !c.is_alphanumeric());",
        'let (k, v) = "host=127.0.0.1".split_once(\'=\').unwrap();',
        'let ms: u64 = "120ms".strip_suffix("ms").unwrap().parse().unwrap();',
        "let char_count = clean.chars().count(); // 按 Unicode 字符计数"
      ].join("\n"),
      note: "只读参数永远优先写 `&str` / `&[T]`；切勿对多字节中文按字节下标切片。"
    },

    // === 类型与错误（4）===
    {
      cat: "types",
      tag: "struct / impl",
      chapter: "Ch 11",
      title: "结构体封装与方法接收者",
      code: [
        "#[derive(Debug, PartialEq)]",
        "struct Account { balance: i64 }",
        "impl Account {",
        "    fn new(init: i64) -> Self { Self { balance: init.max(0) } }",
        "    fn balance(&self) -> i64 { self.balance }",
        "    fn deposit(&mut self, amt: i64) { if amt > 0 { self.balance += amt; } }",
        "}"
      ].join("\n"),
      note: "`&self` 只读，`&mut self` 修改状态，`self` 消费所有权用于状态机流转。"
    },
    {
      cat: "types",
      tag: "enum / match",
      chapter: "Ch 12",
      title: "带载荷枚举、穷尽 match 与模式守卫",
      code: [
        "enum Cmd { Move(i32, i32), Scale(i32), Reset }",
        "match cmd {",
        "    Cmd::Move(dx, dy) if dx != 0 => { x += dx; y += dy; }",
        "    Cmd::Move(_, dy) => y += dy,",
        "    Cmd::Scale(k) => { x *= k; y *= k; }",
        "    Cmd::Reset => { x = 0; y = 0; }",
        "}",
        'let is_info = matches!(tag, "[INFO]" | "[WARN]");'
      ].join("\n"),
      note: "少用通配符 `_ => {}`，把新增枚举变体的遗漏检查交给编译器（`E0004`）。"
    },
    {
      cat: "types",
      tag: "Option<T>",
      chapter: "Ch 13",
      title: "Option 空值安全组合子与 ? 短路",
      code: [
        "fn extract_domain(email: Option<&str>) -> Option<&str> {",
        "    let (_, host) = email?.trim().split_once('@')?;",
        "    (!host.is_empty()).then_some(host)",
        "}",
        'let port = raw.map(str::trim).and_then(|s| s.parse::<u16>().ok()).unwrap_or(80);'
      ].join("\n"),
      note: "闭包返回普通值用 `.map()`；闭包本身返回 `Option` 时用 `.and_then()` 避免嵌套。"
    },
    {
      cat: "types",
      tag: "Result / FromStr",
      chapter: "Ch 14 / 23",
      title: "Result 传播、Newtype 与 FromStr / Display",
      code: [
        "struct Email(String);",
        "impl std::str::FromStr for Email {",
        "    type Err = EmailError;",
        "    fn from_str(s: &str) -> Result<Self, Self::Err> {",
        "        let (u, d) = s.trim().split_once('@').ok_or(EmailError::Bad)?;",
        "        if u.is_empty() || !d.contains('.') { return Err(EmailError::Bad); }",
        "        Ok(Self(s.trim().to_lowercase()))",
        "    }",
        "}"
      ].join("\n"),
      note: "用 `opt.ok_or(err)?` 桥接 `Option`；`TryFrom<&str>` 委托 `value.parse()` 最受 Clippy 青睐。"
    },

    // === 集合与 Trait（4）===
    {
      cat: "collections",
      tag: "Vec / HashSet",
      chapter: "Ch 16",
      title: "Vec 容量预分配与 HashSet O(n) 去重",
      code: [
        "use std::collections::HashSet;",
        "let mut seen = HashSet::with_capacity(nums.len());",
        "let mut out = Vec::with_capacity(nums.len());",
        "for &n in nums {",
        "    if seen.insert(n) { out.push(n); } // 首次插入返回 true",
        "}",
        "out.retain(|&x| x >= 0);               // 原地过滤不新分配"
      ].join("\n"),
      note: "已知结果规模上限时优先 `with_capacity`，把多次堆扩容压缩为一次。"
    },
    {
      cat: "collections",
      tag: "HashMap / BTreeMap",
      chapter: "Ch 17 / 28",
      title: "HashMap Entry API 与 BTreeMap 有序映射",
      code: [
        "use std::collections::{HashMap, BTreeMap};",
        "let mut freq: HashMap<String, usize> = HashMap::new();",
        "for w in text.split_whitespace() {",
        "    *freq.entry(w.to_lowercase()).or_insert(0) += 1;",
        "}",
        "let top = freq.into_iter().max_by(|(w1, c1), (w2, c2)| {",
        "    c1.cmp(c2).then_with(|| w2.cmp(w1)) // 并列按字典序最小胜出",
        "});"
      ].join("\n"),
      note: "高频无序查找选 `HashMap`；需要按键天然升序导出（如任务 ID）请选 `BTreeMap`。"
    },
    {
      cat: "collections",
      tag: "泛型 / where",
      chapter: "Ch 18",
      title: "零成本泛型函数、where 与条件 impl",
      code: [
        "fn largest<T: PartialOrd>(list: &[T]) -> Option<&T> {",
        "    let mut best = list.first()?;",
        "    for x in &list[1..] { if x > best { best = x; } }",
        "    Some(best)",
        "}",
        "let empty = largest::<i32>(&[]); // Turbofish 显式指定类型"
      ].join("\n"),
      note: "返回借用 `Option<&T>` 无需 `T: Copy`/`Clone`；编译期单态化带来零运行开销。"
    },
    {
      cat: "collections",
      tag: "trait / &dyn",
      chapter: "Ch 19",
      title: "自定义 Trait、默认方法与 dyn 动态分发",
      code: [
        "trait Priceable {",
        "    fn base_price(&self) -> u32;",
        "    fn final_price(&self) -> u32 { self.base_price() } // 默认实现",
        "}",
        "fn total(items: &[&dyn Priceable]) -> u32 {",
        "    items.iter().map(|i| i.final_price()).sum()",
        "}"
      ].join("\n"),
      note: "同类型集合用泛型静态分发；异构混合集合用 `&dyn Trait` / `Box<dyn Trait>`；扣减用 `saturating_sub`。"
    },

    // === 闭包与并发（3）===
    {
      cat: "functional",
      tag: "'a / 省略规则",
      chapter: "Ch 20",
      title: "生命周期标注 'a 与持有引用的结构体",
      code: [
        "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {",
        "    if x.chars().count() >= y.chars().count() { x } else { y }",
        "}",
        "struct Excerpt<'a> { part: &'a str } // 实例不可活过所借文本",
        "impl<'a> Excerpt<'a> {",
        "    fn as_str(&self) -> &'a str { self.part }",
        "}"
      ].join("\n"),
      note: "单输入引用或含 `&self` 时自动省略 `'a`；多输入引用返回引用时需显式标注交集约束。"
    },
    {
      cat: "functional",
      tag: "Fn / Iterator",
      chapter: "Ch 21–22 / 26",
      title: "闭包捕获与零成本迭代器管线",
      code: [
        "fn make_adder(d: i32) -> impl Fn(i32) -> i32 { move |n| n + d }",
        "let sum: i64 = items.iter()                 // .iter() -> &T",
        "    .filter_map(|s| s.trim().parse::<i64>().ok())",
        "    .filter(|&n| n > 0)",
        "    .map(|n| n * n)",
        "    .sum();                                 // 消费者驱动零分配融合"
      ].join("\n"),
      note: "`move` 只决定所有权进闭包，只要不消费捕获值依然是 `Fn`；自定义 `Iterator` 只需写 `next()`。"
    },
    {
      cat: "functional",
      tag: "SmartPtr / Sync",
      chapter: "Ch 24–25",
      title: "智能指针与无畏并发（Box / Rc / Arc / mpsc）",
      code: [
        "let node = Box::new(IntList::Nil);                  // 堆分配 / 递归",
        "let local = Rc::new(RefCell::new(Vec::<String>::new())); // 单线程共享可变",
        "let shared = Arc::new(Mutex::new(0usize));          // 多线程共享可变",
        "let (tx, rx) = std::sync::mpsc::channel();",
        "let s = tx.clone();",
        "std::thread::spawn(move || { s.send(42).unwrap(); });",
        "drop(tx); // 释放主线程发送端，防止 rx 永久阻塞"
      ].join("\n"),
      note: "单线程用 `Rc<RefCell<T>>`，跨线程必换 `Arc<Mutex<T>>`（`Send + Sync` 编译期把关）。"
    },

    // === 排错与测试（2）===
    {
      cat: "errors",
      tag: "E0004–E0596",
      chapter: "全课程",
      title: "高频 rustc 报错码速查与一招修复",
      wide: true,
      kind: "errors",
      keywords: "error E0382 E0596 E0502 E0499 E0308 E0004 E0106 E0373 E0072 E0277 报错 排错 借用 移动 生命周期",
      rows: [
        { code: "E0382", cause: "值已 Move 失效", fix: "改传借用 `&T`；确需独立副本再 `.clone()`" },
        { code: "E0596", cause: "缺少可变权限", fix: "绑定处 `let mut` 与引用签名 `&mut` 双向加齐" },
        { code: "E0502", cause: "读写借用重叠", fix: "先算出独立值结束读借用（NLL），再 `push`/修改" },
        { code: "E0499", cause: "重复可变借用", fix: "切片互换改用 `slice.swap(i, j)` 或 `split_at_mut`" },
        { code: "E0308", cause: "返回类型不匹配", fix: "检查函数末行是否误加 `;` 导致块变成 `()`" },
        { code: "E0004", cause: "match 未穷尽", fix: "补齐缺失枚举变体分支，勿滥用 `_ => {}`" },
        { code: "E0106", cause: "缺生命周期标注", fix: "多输入引用返回引用时统一标 `fn f<'a>(...)`" },
        { code: "E0373", cause: "线程闭包借用风险", fix: "给 `thread::spawn(move || ...)` 加 `move` 移交所有权" },
        { code: "E0072", cause: "递归类型大小无限", fix: "自引用字段外包一层 `Box<Self>` 固定指针宽度" },
        { code: "E0277", cause: "未满足 Trait 约束", fix: "数值混算显式 `as f64`，或补齐 `impl Trait`" }
      ],
      note: "遇到一连串报错时永远从第一条开始修，并优先阅读 `rustc` 蓝色 `help:` 修复建议。"
    },
    {
      cat: "errors",
      tag: "#[test] / Cargo",
      chapter: "工程实战",
      title: "单元测试断言与本机 Cargo 工具链",
      wide: true,
      code: [
        "#[cfg(test)]",
        "mod tests {",
        "    use super::*;",
        "    #[test]",
        "    fn checks_behavior() {",
        "        assert_eq!(add(2, 3), 5);",
        "        assert!(is_prime(17));",
        "    }",
        "}",
        "// 终端常用命令: cargo test | cargo clippy -- -D warnings | cargo fmt"
      ].join("\n"),
      note: "通过全部 `#[test]` 且 `cargo clippy` 零警告，即可在本站获得每章「精锻」徽章。"
    }
  ];

  // DOM References
  const modeSwitch = document.querySelector("#modeSwitch");
  const modeThumb = document.querySelector("#modeThumb");
  const chapterNavGroup = document.querySelector("#chapterNavGroup");
  const chapterTrigger = document.querySelector("#chapterTrigger");
  const chapterTriggerNum = document.querySelector("#chapterTriggerNum");
  const chapterTriggerTitle = document.querySelector("#chapterTriggerTitle");
  const prevChapterBtn = document.querySelector("#prevChapterBtn");
  const nextChapterBtn = document.querySelector("#nextChapterBtn");
  const chapterPopover = document.querySelector("#chapterPopover");
  const levelList = document.querySelector("#levelList");

  const studyGrid = document.querySelector("#studyGrid");
  const paneSplitter = document.querySelector("#paneSplitter");
  const lessonArticle = document.querySelector("#lessonArticle");
  const lessonColumn = document.querySelector(".lesson-column");
  const practiceColumn = document.querySelector("#practiceColumn");
  const editorChallengeTag = document.querySelector("#editorChallengeTag");

  const codeEditor = document.querySelector("#codeEditor");
  const editorLines = document.querySelector("#editorLines");
  const consoleOutput = document.querySelector("#consoleOutput");
  const runMeta = document.querySelector("#runMeta");
  const dockTabs = document.querySelector("#dockTabs");
  const toggleDockSize = document.querySelector("#toggleDockSize");
  const clippySummary = document.querySelector("#clippySummary");
  const clippyResults = document.querySelector("#clippyResults");
  const runClippyBtn = document.querySelector("#runClippyBtn");
  const focusClippy = document.querySelector("#focusClippy");

  const themeToggle = document.querySelector("#themeToggle");
  const progressBar = document.querySelector("#progressBar");
  const progressText = document.querySelector("#progressText");
  const forgedCountPill = document.querySelector("#forgedCountPill");
  const forgedText = document.querySelector("#forgedText");
  const popoverProgressLegend = document.querySelector("#popoverProgressLegend");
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
  const locateButtons = document.querySelectorAll("#locateError, #focusLocateError");
  const runButtons = document.querySelectorAll("#runCode, #focusRun");
  const formatButtons = document.querySelectorAll("#formatCode, #focusFormat");
  const submitTask = document.querySelector("#submitTask");
  const resetChapter = document.querySelector("#resetChapter");
  const focusLessonTitle = document.querySelector("#focusLessonTitle");
  const answerLessonTitle = document.querySelector("#answerLessonTitle");

  const sandboxView = document.querySelector("#sandboxView");
  const sandboxTemplates = document.querySelector("#sandboxTemplates");
  const sandboxEditor = document.querySelector("#sandboxEditor");
  const sandboxLines = document.querySelector("#sandboxLines");
  const sandboxHighlight = document.querySelector("#sandboxHighlight");
  const sandboxOutput = document.querySelector("#sandboxOutput");
  const sandboxMeta = document.querySelector("#sandboxMeta");
  const sandboxRunBtn = document.querySelector("#sandboxRun");
  const sandboxTestBtn = document.querySelector("#sandboxTest");
  const sandboxClippyBtn = document.querySelector("#sandboxClippy");
  const sandboxFormatBtn = document.querySelector("#sandboxFormat");
  const sandboxDownloadBtn = document.querySelector("#sandboxDownload");
  const sandboxClearBtn = document.querySelector("#sandboxClear");

  const btnCheatsheet = document.querySelector("#btnCheatsheet");
  const cheatsheetModal = document.querySelector("#cheatsheetModal");
  const cheatsheetTabs = document.querySelector("#cheatsheetTabs");
  const cheatsheetBody = document.querySelector("#cheatsheetBody");
  const cheatsheetGrid = document.querySelector("#cheatsheetGrid");
  const cheatsheetSearch = document.querySelector("#cheatsheetSearch");
  const cheatsheetSearchClear = document.querySelector("#cheatsheetSearchClear");
  const cheatsheetMatchMeta = document.querySelector("#cheatsheetMatchMeta");
  const btnCloseCheatsheet = document.querySelector("#btnCloseCheatsheet");
  const confirmModal = document.querySelector("#confirmModal");
  const confirmModalTitle = document.querySelector("#confirmModalTitle");
  const confirmModalDesc = document.querySelector("#confirmModalDesc");
  const btnCloseConfirm = document.querySelector("#btnCloseConfirm");
  const btnCancelConfirm = document.querySelector("#btnCancelConfirm");
  const btnConfirmAction = document.querySelector("#btnConfirmAction");
  const copyAnswerBtn = document.querySelector("#copyAnswerBtn");
  const applyAnswerBtn = document.querySelector("#applyAnswerBtn");

  const iconBookOpenSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
  const iconCloseSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"/></svg>';
  const chevronDownSvg = '<svg class="hint-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const thinkChevronSvg = '<svg class="think-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const lockIconSvg = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="7.2" width="9.6" height="6.8" rx="1.8"/><path d="M5.4 7.2V5.3a2.6 2.6 0 0 1 5.2 0v1.9"/></svg>';
  const starSvg = '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9.2l-5 4.4 1.5 6.4L12 16.6 6.5 20 8 13.6 3 9.2l6.4-.8z"/></svg>';

  // State
  let appMode = "course";
  let currentLessonIndex = 0;
  let completedLessons = 0;
  let passedTestCaseIdsByLessonId = {};
  let failedTestCaseIdsByLessonId = {};
  let selectedTestCaseIdByLessonId = {};
  let clippyCleanLessonIds = new Set();
  let forgedLessonIds = new Set();
  let progressResetId = "";
  let activeRun = null;
  let activeSandboxRun = null;
  let isFormatting = false;
  let errorLine;
  let activeDockTab = "output";
  let activeSheet = null;
  let sheetOpener = null;
  let confirmActionHandler = null;
  let focusCloseTimer = 0;
  let focusOpener = null;
  let activeCheatsheetCat = "all";
  let cheatsheetQuery = "";
  let activeSandboxTemplateId = "ownership";
  let currentVisualizer = null;
  let popoverCloseTimer = 0;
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

  // Rust Syntax Highlighter
  const rustTokens = [
    ["comment", /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/],
    ["attr", /#!?\[[^\]]*\]/],
    ["string", /r#"(?:[\s\S]*?)"#|"(?:\\.|[^"\\\r\n])*"|'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F_]+\}|.)|[^'\\\r\n])'/],
    ["lifetime", /'(?:static|_|\b[a-zA-Z_][a-zA-Z0-9_]*\b)/],
    ["macro", /\b[a-z_][a-z0-9_]*!/],
    ["keyword", /\b(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while)\b/],
    ["type", /\b(?:bool|char|str|f32|f64|i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|String|Vec|Option|Some|None|Result|Ok|Err|HashMap|HashSet|BTreeMap|BTreeSet|Box|Rc|Arc|Weak|RefCell|Cell|Mutex|RwLock|Iterator|IntoIterator|From|Into|TryFrom|TryInto|FromStr|Display|Debug|Clone|Copy|PartialEq|Eq|PartialOrd|Ord|Default|Send|Sync|Drop|Fn|FnMut|FnOnce|Ordering)\b/],
    ["number", /\b(?:0x[0-9a-fA-F_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:_?(?:i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64))?)\b/]
  ];
  const rustTokenPattern = new RegExp(rustTokens.map(([, p]) => `(${p.source})`).join("|"), "gm");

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

  // Persistence
  function readStoredProgress() {
    try {
      progressResetId = localStorage.getItem(resetStorageKey) ?? "";
      const raw = localStorage.getItem(progressStorageKey) || localStorage.getItem("rust-forge-progress-v1");
      if (!raw) return;
      const data = JSON.parse(raw);
      if ((data.resetId ?? "") !== progressResetId) return;
      if (Number.isInteger(data.completedLessons)) {
        completedLessons = Math.max(0, Math.min(totalLessons, data.completedLessons));
      }
      if (data.passed && typeof data.passed === "object") passedTestCaseIdsByLessonId = data.passed;
      if (Array.isArray(data.forged)) forgedLessonIds = new Set(data.forged.map(Number));
      if (Array.isArray(data.clippyClean)) clippyCleanLessonIds = new Set(data.clippyClean.map(Number));
    } catch {}
  }

  function writeStoredProgress() {
    try {
      localStorage.setItem(progressStorageKey, JSON.stringify({
        resetId: progressResetId,
        completedLessons,
        passed: passedTestCaseIdsByLessonId,
        forged: [...forgedLessonIds],
        clippyClean: [...clippyCleanLessonIds]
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

  function maybeAwardForged(lesson) {
    if (!lesson) return false;
    const cases = getTestCases(lesson);
    const passed = getPassedIds(lesson);
    const allPassed = cases.length > 0 && cases.every((c) => passed.has(c.id));
    if (allPassed && clippyCleanLessonIds.has(lesson.id)) {
      const wasNew = !forgedLessonIds.has(lesson.id);
      forgedLessonIds.add(lesson.id);
      writeStoredProgress();
      renderProgress();
      renderLevels();
      updateLessonForgedBadge(lesson);
      return wasNew;
    }
    return false;
  }

  function setPassedTestCases(lesson, ids, failedIds = []) {
    const key = getLessonKey(lesson);
    passedTestCaseIdsByLessonId[key] = Array.from(new Set(ids));
    failedTestCaseIdsByLessonId[key] = Array.from(new Set(failedIds));
    writeStoredProgress();
    renderTestCases(lesson);
    updateResetButtonState();
    maybeAwardForged(lesson);
  }

  // Copy
  async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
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
    let paragraph = [], unorderedList = [], orderedList = [], orderedStart = 1, blockquote = [], tableRows = [];
    let insideCodeBlock = false, codeBlockLang = "", codeBlockContent = [];

    const flushParagraph = () => { if (paragraph.length) { html.push(`<p>${inlineCode(paragraph.join(" "))}</p>`); paragraph = []; } };
    const flushUnorderedList = () => { if (unorderedList.length) { html.push(`<ul>${unorderedList.map((i) => `<li>${inlineCode(i)}</li>`).join("")}</ul>`); unorderedList = []; } };
    const flushOrderedList = () => {
      if (!orderedList.length) return;
      const startAttr = orderedStart > 1 ? ` start="${orderedStart}"` : "";
      html.push(`<ol${startAttr}>${orderedList.map((i) => `<li>${inlineCode(i)}</li>`).join("")}</ol>`);
      orderedList = [];
      orderedStart = 1;
    };
    const flushBlockquote = () => {
      if (!blockquote.length) return;
      const m = blockquote[0].match(/^\[!(WARN|TIP)\]\s*(.*)$/i);
      if (m) {
        const kind = m[1].toLowerCase();
        const title = m[2] || (kind === "warn" ? "常见避坑" : "工程提示");
        const bodyHtml = blockquote.slice(1).filter(Boolean).map((l) => `<p>${inlineCode(l)}</p>`).join("");
        html.push(`<div class="lesson-callout ${kind}"><span class="callout-title">${escapeHtml(title)}</span>${bodyHtml}</div>`);
      } else {
        html.push(`<blockquote>${inlineCode(blockquote.join(" "))}</blockquote>`);
      }
      blockquote = [];
    };
    const parseCells = (row) => row.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    const flushTable = () => {
      if (tableRows.length < 2) { paragraph.push(...tableRows); tableRows = []; flushParagraph(); return; }
      const headers = parseCells(tableRows[0]);
      const bodyStart = /^\|?[\s:-]+\|[\s|:-]*$/.test(tableRows[1]) ? 2 : 1;
      const bodyRows = tableRows.slice(bodyStart).map(parseCells);
      html.push(`<div class="table-wrap"><table class="lesson-table"><thead><tr>${headers.map((h) => `<th>${inlineCode(h)}</th>`).join("")}</tr></thead><tbody>${bodyRows.map((c) => `<tr>${c.map((v) => `<td>${inlineCode(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      tableRows = [];
    };
    const flushAll = () => { flushParagraph(); flushUnorderedList(); flushOrderedList(); flushBlockquote(); if (tableRows.length) flushTable(); };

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
          const preClass = isRust || isCopyable ? "" : ' class="is-output"';
          html.push(isCopyable
            ? `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span><button class="copy-snippet-btn" type="button" aria-label="复制代码">复制</button></div><pre${preClass}><code>${renderedCode}</code></pre></div>`
            : `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span></div><pre${preClass}><code>${renderedCode}</code></pre></div>`);
          codeBlockContent = []; codeBlockLang = "";
        } else { codeBlockContent.push(line); }
        continue;
      }
      if (trimmed.startsWith("```")) { flushAll(); insideCodeBlock = true; codeBlockLang = trimmed.slice(3).trim().toLowerCase(); continue; }
      if (!trimmed) { flushAll(); continue; }
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) { flushParagraph(); flushUnorderedList(); flushOrderedList(); flushBlockquote(); tableRows.push(trimmed); continue; }
      if (tableRows.length) flushTable();
      if (trimmed.startsWith(">")) { flushParagraph(); flushUnorderedList(); flushOrderedList(); blockquote.push(trimmed.slice(1).trim()); continue; }
      flushBlockquote();
      const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (heading) { flushParagraph(); flushUnorderedList(); flushOrderedList(); html.push(`<h${Math.min(3, heading[1].length + 1)}>${inlineCode(heading[2])}</h${Math.min(3, heading[1].length + 1)}>`); continue; }
      const ul = trimmed.match(/^-\s+(.+)$/);
      if (ul) { flushParagraph(); flushOrderedList(); unorderedList.push(ul[1]); continue; }
      const ol = trimmed.match(/^(\d+)\.\s+(.+)$/);
      if (ol) {
        flushParagraph();
        flushUnorderedList();
        if (!orderedList.length) orderedStart = Number(ol[1]) || 1;
        orderedList.push(ol[2]);
        continue;
      }
      flushUnorderedList(); flushOrderedList(); paragraph.push(trimmed);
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
        anim = bodyEl.animate([{ height: `${startH}px`, opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        anim.onfinish = () => { detailsEl.open = false; anim = null; };
      } else {
        detailsEl.open = true;
        const targetH = bodyEl.scrollHeight;
        anim = bodyEl.animate([{ height: "0px", opacity: 0 }, { height: `${targetH}px`, opacity: 1 }], { duration: 210, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        anim.onfinish = () => { anim = null; };
      }
    });
  }

  // Mode Switch (Course Forge vs Free Sandbox)
  function syncModeThumb() {
    const activeTab = modeSwitch?.querySelector(".mode-tab.is-active");
    if (!activeTab || !modeThumb) return;
    modeThumb.style.width = `${activeTab.offsetWidth}px`;
    modeThumb.style.transform = `translateX(${activeTab.offsetLeft - 3}px)`;
  }

  function setAppMode(mode) {
    if (appMode === mode) return;
    appMode = mode;
    closeChapterPopover({ immediate: true });
    setAnswerDrawer(false);
    modeSwitch.querySelectorAll(".mode-tab").forEach((tab) => {
      const sel = tab.dataset.mode === mode;
      tab.classList.toggle("is-active", sel);
      tab.setAttribute("aria-selected", String(sel));
    });
    syncModeThumb();

    const isSandbox = mode === "sandbox";
    studyGrid.hidden = isSandbox;
    sandboxView.hidden = !isSandbox;
    chapterNavGroup.hidden = isSandbox;

    if (isSandbox) {
      syncEditorChrome(sandboxEditor, sandboxLines);
      sandboxEditor.focus({ preventScroll: true });
    } else {
      syncEditorChrome(codeEditor, editorLines);
    }
  }

  // Portaled Liquid Glass Chapter Popover (measures offsetWidth/offsetHeight to avoid scale drift!)
  function positionChapterPopover() {
    if (chapterPopover.hidden) return;
    const rect = chapterNavGroup.getBoundingClientRect();
    const menuW = chapterPopover.offsetWidth;
    const menuH = chapterPopover.offsetHeight;
    const margin = 10;
    let left = rect.left;
    if (left + menuW > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - menuW - margin);
    }
    let top = rect.bottom + 8;
    if (top + menuH > window.innerHeight - margin && rect.top - menuH - 8 >= margin) {
      top = rect.top - menuH - 8;
    }
    chapterPopover.style.left = `${Math.round(left)}px`;
    chapterPopover.style.top = `${Math.round(top)}px`;
  }

  function openChapterPopover() {
    window.clearTimeout(popoverCloseTimer);
    renderLevels();
    chapterPopover.hidden = false;
    chapterTrigger.setAttribute("aria-expanded", "true");
    positionChapterPopover();
    void chapterPopover.offsetWidth;
    chapterPopover.classList.add("is-open");
    chapterPopover.querySelector(".level-item.is-active")?.scrollIntoView({ block: "center" });
  }

  function closeChapterPopover({ immediate = false } = {}) {
    if (chapterPopover.hidden) return;
    chapterPopover.classList.remove("is-open");
    chapterTrigger.setAttribute("aria-expanded", "false");
    const finish = () => { if (!chapterPopover.classList.contains("is-open")) chapterPopover.hidden = true; };
    if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else {
      window.clearTimeout(popoverCloseTimer);
      popoverCloseTimer = window.setTimeout(finish, 160);
    }
  }

  function renderLevels() {
    let idx = 0;
    levelList.innerHTML = courseGroups.map((group) => `
      <section class="level-group">
        <div class="level-group-title">${escapeHtml(group.title)}</div>
        ${group.lessons.map((lesson) => {
          const itemIndex = idx++;
          const isCurrent = itemIndex === currentLessonIndex;
          const isCompleted = itemIndex < completedLessons;
          const isLocked = isLessonLocked(itemIndex);
          const isForged = forgedLessonIds.has(lesson.id);
          const fixChip = lesson.challengeType === "fix" ? `<span class="level-fix-chip">修错</span>` : "";
          const badge = isLocked
            ? `<span class="lesson-lock" aria-hidden="true">${lockIconSvg}</span>`
            : isForged
              ? `<span class="badge-forged">${starSvg} 精锻</span>`
              : isCompleted
                ? `<span class="badge-passed" aria-label="已通过">✓</span>`
                : "";
          return `
            <button class="level-item ${isCurrent ? "is-active" : ""} ${isCompleted ? "is-completed" : ""} ${isLocked ? "is-locked" : ""}"
              type="button" data-lesson-index="${itemIndex}"
              ${isCurrent ? 'aria-current="step"' : ""}
              ${isLocked ? 'disabled aria-disabled="true"' : 'aria-disabled="false"'}>
              <span class="lesson-index">${String(itemIndex + 1).padStart(2, "0")}</span>
              <span class="level-copy"><strong>${escapeHtml(lesson.title)}</strong>${fixChip}</span>
              <span class="level-badges">${badge}</span>
            </button>
          `;
        }).join("")}
      </section>
    `).join("");
  }

  function updateChapterHeaderNav(lesson, index) {
    chapterTriggerNum.textContent = String(index + 1).padStart(2, "0");
    chapterTriggerTitle.textContent = lesson.title;
    prevChapterBtn.disabled = index <= 0;
    nextChapterBtn.disabled = index + 1 >= totalLessons || isLessonLocked(index + 1);
    if (editorChallengeTag) {
      const isFix = lesson.challengeType === "fix";
      editorChallengeTag.hidden = !isFix;
      if (isFix) editorChallengeTag.textContent = `修错挑战 · ${lesson.expectedStarterError || "rustc"}`;
    }
  }

  function updateLessonForgedBadge(lesson) {
    const badge = document.querySelector("#lessonForgedBadge");
    if (badge && lesson) badge.hidden = !forgedLessonIds.has(lesson.id);
  }

  function renderLessonContent(lesson, displayIndex = currentLessonIndex) {
    currentVisualizer?.destroy();
    currentVisualizer = null;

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

    const isFix = lesson.challengeType === "fix";
    const taskTitle = isFix ? `修错挑战 · 征服 ${lesson.expectedStarterError || "借用检查器"}` : "本章任务";
    const hintBodyHtml = Array.isArray(lesson.hints) && lesson.hints.length > 0
      ? `<ol class="hint-step-list">${lesson.hints.map((step, i) => `
          <li class="hint-step-item">
            <span class="hint-step-num">${String(i + 1).padStart(2, "0")}</span>
            <span>${inlineCode(step)}</span>
          </li>
        `).join("")}</ol>`
      : `<p class="hint-copy">${inlineCode(lesson.hint || "")}</p>`;

    lessonArticle.innerHTML = `
      <div class="lesson-facts">
        <div class="fact-left">
          <span class="fact-chapter">第 ${displayIndex + 1} / ${totalLessons} 章 · ${escapeHtml(lesson.difficulty)}</span>
          ${isFix ? `<span class="fact-fix-pill">Rustlings 修错</span>` : ""}
        </div>
        <div class="fact-right">
          <span class="fact-forged-badge" id="lessonForgedBadge" ${forgedLessonIds.has(lesson.id) ? "" : "hidden"}>${starSvg} 已精锻</span>
          <span class="fact-status" id="lessonFactStatus"></span>
        </div>
      </div>
      <h1>${displayIndex + 1}. ${escapeHtml(lesson.title)}</h1>
      <section class="lesson-task ${isFix ? "is-fix-task" : ""}" aria-labelledby="taskHeading">
        <h2 id="taskHeading">${escapeHtml(taskTitle)}</h2>
        <div class="prose">${renderMarkdown(task || "")}</div>
      </section>
      <details class="hint-disclosure" id="lessonHintCard">
        <summary>
          <span class="hint-summary-left">
            <span class="hint-badge">提示</span>
            <span>展开分步解题思路</span>
          </span>
          ${chevronDownSvg}
        </summary>
        <div class="disclosure-body">
          ${hintBodyHtml}
        </div>
      </details>
      <section class="viz-card" id="vizMount" aria-label="交互式内存与所有权透视镜"></section>
      <div class="prose lesson-guide">${renderMarkdown(guide || "")}</div>
      ${thinkHtml}
      ${displayIndex >= 1 ? `
        <details class="study-disclosure">
          <summary>在本机编译运行</summary>
          <p>下载源码后，使用本机 <code>rustc</code>（Edition 2024）直接编译验证：</p>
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

    const vizEl = lessonArticle.querySelector("#vizMount");
    if (vizEl && typeof RustVisualizer !== "undefined") {
      const sceneKey = RustVisualizer.sceneForLesson(lesson.id);
      currentVisualizer = RustVisualizer.mount(vizEl, sceneKey, highlightRust);
    }

    attachDisclosureAnimation(
      lessonArticle.querySelector("#lessonHintCard"),
      lessonArticle.querySelector("#lessonHintCard .disclosure-body")
    );
    attachDisclosureAnimation(
      lessonArticle.querySelector("#lessonThinkCard"),
      lessonArticle.querySelector("#lessonThinkCard .disclosure-body")
    );
  }

  // Unified Cargo Dock Tabs
  function setDockTab(tabName) {
    activeDockTab = tabName;
    dockTabs.querySelectorAll(".dock-tab").forEach((btn) => {
      const sel = btn.dataset.dockTab === tabName;
      btn.classList.toggle("is-active", sel);
      btn.setAttribute("aria-selected", String(sel));
    });
    document.querySelectorAll(".dock-pane").forEach((pane) => {
      const active = pane.dataset.dockPane === tabName;
      pane.hidden = !active;
      pane.classList.toggle("is-active", active);
    });
  }

  function renderTestCases(lesson = getCurrentLesson()) {
    const cases = getTestCases(lesson);
    const selected = getSelectedTestCase(lesson);
    const passedIds = getPassedIds(lesson);
    const failedIds = getFailedIds(lesson);
    const passedCount = cases.filter((c) => passedIds.has(c.id)).length;
    const allPassed = passedCount === cases.length && cases.length > 0;

    testSummary.textContent = `${passedCount}/${cases.length}`;
    testSummary.className = `dock-tab-pill${allPassed ? " is-ok" : ""}`;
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
      testPreviewTitle.textContent = `${lesson.verifyMode === "stdout" ? "标准输出断言" : "#[test] 断言预览"} · ${selected.title}`;
      const previewSource = selected.preview || selected.code || "";
      testPreviewCode.innerHTML = lesson.verifyMode === "test" ? highlightRust(previewSource) : escapeHtml(previewSource);
    }

    if (focusTestList) {
      focusTestList.innerHTML = cases.map((tc) => {
        const isPassed = passedIds.has(tc.id);
        const isFailed = !isPassed && failedIds.has(tc.id);
        const badge = isPassed ? "通过 ✓" : isFailed ? "未通过 ✗" : "待验证";
        return `<div class="focus-test-row ${isPassed ? "is-passed" : ""} ${isFailed ? "is-failed" : ""}"><span>${escapeHtml(tc.title)}</span><strong>${badge}</strong></div>`;
      }).join("");
    }
  }

  function resetClippyPanel(lesson) {
    const isClean = lesson && clippyCleanLessonIds.has(lesson.id);
    clippySummary.hidden = !isClean;
    clippySummary.textContent = isClean ? "0 警告" : "";
    clippySummary.className = `dock-tab-pill${isClean ? " is-ok" : ""}`;
    if (isClean) {
      clippyResults.innerHTML = `
        <div class="clippy-clean-card">
          <div>
            <strong>Clippy 零警告 · 代码风格地道</strong>
            <span>${forgedLessonIds.has(lesson.id) ? "本章已获得「精锻」徽章！" : "完成本章「提交验证」后即可点亮「精锻」徽章。"}</span>
          </div>
          <button class="soft-button" id="runClippyInline" type="button">重新体检</button>
        </div>
      `;
    } else {
      clippyResults.innerHTML = `
        <div class="clippy-empty">
          <p>运行官方 <strong>Clippy</strong> 静态检查，通过测试且零警告后点亮本章「精锻」徽章。</p>
          <button class="soft-button" id="runClippyInline" type="button">立即体检</button>
        </div>
      `;
    }
  }

  function parseClippyLints(stderr) {
    const text = String(stderr || "");
    const blocks = text.split(/(?=^(?:warning|error)(?:\[[^\]]+\])?: )/m);
    const lints = [];
    for (const blk of blocks) {
      const header = blk.match(/^(warning|error)(?:\[[^\]]+\])?: (.+)$/m);
      if (!header) continue;
      if (/^warning: `playground`/.test(blk) || /^error: could not compile/.test(blk)) continue;
      const loc = blk.match(/-->\s*src\/main\.rs:(\d+):(\d+)/);
      const help = blk.match(/help:\s*([^\n]+)/);
      const urlMatch = blk.match(/(https:\/\/rust-lang\.github\.io\/rust-clippy[^\s]+|https:\/\/clippy\.rust-lang\.org[^\s]+)/);
      lints.push({
        level: header[1],
        title: header[2].trim(),
        line: loc ? Number(loc[1]) : null,
        help: help ? help[1].trim() : "",
        url: urlMatch ? urlMatch[1] : ""
      });
    }
    return lints;
  }

  function renderAnswerContent(lesson) {
    if (copyAnswerBtn) { copyAnswerBtn.textContent = "复制代码"; copyAnswerBtn.classList.remove("is-copied"); }
    const notes = Array.isArray(lesson.solutionNotes) && lesson.solutionNotes.length > 0
      ? lesson.solutionNotes
      : [lesson.hint || "参考下面的地道实现完成当前章节。"];
    const notesHtml = `
      <div class="answer-notes">
        <strong class="answer-notes-title">实现解析与地道要点</strong>
        <ul class="answer-note-list">
          ${notes.map((n) => `<li>${inlineCode(n)}</li>`).join("")}
        </ul>
      </div>
    `;
    answerContent.innerHTML = `
      ${notesHtml}
      <div class="code-example">
        <div class="code-example-bar"><span class="code-example-lang">Rust · main.rs（Clippy 零警告参考）</span></div>
        <pre><code>${highlightRust(lesson.answerCode || "")}</code></pre>
      </div>
    `;
  }

  function renderProgress() {
    const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
    progressText.textContent = `${completedLessons}/${totalLessons} 通关`;
    forgedText.textContent = `${forgedLessonIds.size} 精锻`;
    forgedCountPill?.classList.toggle("has-forged", forgedLessonIds.size > 0);
    if (popoverProgressLegend) {
      popoverProgressLegend.textContent = `${completedLessons}/${totalLessons} 通关 · ${forgedLessonIds.size} 精锻`;
    }
    progressBar.style.width = `${percent}%`;
    updateResetButtonState();
  }

  function updateResetButtonState() {
    const hasPassed = Object.values(passedTestCaseIdsByLessonId).some((ids) => Array.isArray(ids) && ids.length > 0);
    const canReset = completedLessons > 0 || forgedLessonIds.size > 0 || (draftStore && draftStore.hasDrafts()) || hasPassed;
    resetProgress.disabled = !canReset;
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
    if (canOpen) nextLessonButton.setAttribute("aria-label", `进入第 ${index + 1} 章：${lesson.title}`);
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

  // Console & Run State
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
    runClippyBtn.disabled = Boolean(run);
    if (focusSubmit) focusSubmit.disabled = Boolean(run);
    if (focusClippy) focusClippy.disabled = Boolean(run);
    formatButtons.forEach((b) => { b.disabled = Boolean(run) || isFormatting; });
    runButtons.forEach((btn) => {
      btn.dataset.running = run ? "true" : "false";
      btn.querySelector("[data-run-label]").textContent = run ? "停止" : "运行";
    });
    setRunFeedback(errorLine);
  }

  function cancelRun() {
    if (!activeRun) return;
    activeRun.abort();
    setActiveRun(null);
  }

  // Rust Compiler Helpers
  function parseCompileTime(stderr) {
    const m = String(stderr || "").match(/Finished .*? in ([0-9.]+s)/);
    return m ? m[1] : "";
  }

  function cleanCargoStderr(stderr, keepErrors) {
    return String(stderr || "").split(/\r?\n/).filter((line) => {
      const t = line.trim();
      if (!t) return true;
      if (/^(Compiling|Checking|Finished|Running)\s+/.test(t)) return false;
      if (!keepErrors && /^warning: `playground`/.test(t)) return false;
      return true;
    }).join("\n").trim();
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
      return "测试模块未能匹配你的代码签名：请核对本章任务要求的函数名、结构体/枚举名、参数类型与返回类型。";
    }
    const text = String(stderr || "");
    const rules = [
      [/E0382/, "E0382 所有权已转移：变量已被 Move 移走，可改为传借用 &T 或按需调用 .clone()。"],
      [/E0502/, "E0502 借用冲突：不可变借用尚未结束时不能可变借用同一容器；先算出独立值结束读锁，再 push/修改。"],
      [/E0499/, "E0499 重复可变借用：同一值不能同时存在两个 &mut 引用；交换切片元素请用 slice.swap(i, j)。"],
      [/E0596|E0384/, "变量或引用默认不可变：需要原地修改时，请在变量绑定与引用签名处加上 mut。"],
      [/E0308/, "E0308 类型不匹配：核对返回类型，检查尾表达式是否误加分号导致返回 ()。"],
      [/E0106/, "E0106 缺少生命周期标注：多个引用输入并返回引用时，请标注相同的生命周期参数 'a。"],
      [/E0373/, "E0373 线程闭包借用风险：跨线程闭包必须加 move 关键字接管局部变量所有权。"],
      [/E0597|E0515/, "引用存活期不足：不能返回局部变量的引用，请返回拥有所有权的类型（如 String / Vec）。"],
      [/E0277/, "E0277 未满足 Trait 约束：该类型尚未实现所需 Trait（混算请显式 as f64，或补全 impl Trait）。"],
      [/E0004/, "E0004 match 未穷尽：请补齐所有枚举变体的匹配分支。"],
      [/E0507/, "E0507 无法从借用中移出所有权：对引用字段请借用、Copy 或使用 .clone()。"],
      [/E0072/, "E0072 递归类型大小无限：自嵌套枚举或结构体需要用 Box<Self> 固定栈上指针宽度。"],
      [/E0716/, "E0716 临时值提前释放：先用 let 变量绑定临时结果，再借用它的引用。"],
      [/E0621/, "E0621 需要显式生命周期标注：请确认输入与输出引用的 'a 标注相互匹配。"],
      [/E0521/, "E0521 借用数据逃逸出函数或线程：请改用拥有所有权的类型或 move 移交所有权。"],
      [/E0046/, "E0046 Trait 实现不完整：请补齐该 Trait 声明的全部必需方法或关联类型。"],
      [/E0369/, "E0369 运算符未为该类型实现：检查左右操作数类型是否一致，或添加相应 Trait 约束。"],
      [/E0425/, "E0425 未找到名称：检查变量、函数名拼写与 use 导入。"]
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

  async function postPlayground(url, payload, signal) {
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    signal?.addEventListener("abort", onAbort, { once: true });
    const timeoutId = window.setTimeout(() => controller.abort(), executionTimeoutMs);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      if (response.status === 429) throw new Error("请求过于频繁，请稍等几秒再试。");
      if (!response.ok) throw new Error(`官方 Rust Playground 请求失败 (HTTP ${response.status})。`);
      return await response.json();
    } catch (err) {
      if (controller.signal.aborted && !signal?.aborted) throw new Error("编译或运行超时，请检查是否存在死循环。");
      throw err;
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener("abort", onAbort);
    }
  }

  // Course Run / Verify / Clippy
  async function runMainCode() {
    if (activeRun) return;
    const lesson = getCurrentLesson();
    const sourceCode = codeEditor.value;
    const userLines = sourceCode.split("\n").length;
    const run = new AbortController();
    setDockTab("output");
    setRunFeedback();
    setActiveRun(run);
    setConsoleStatus("编译运行中...");

    try {
      const data = await postPlayground(playgroundExecuteUrl, {
        channel: "stable", mode: "debug", edition: rustEdition, crateType: "bin", tests: false, code: sourceCode
      }, run.signal);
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
      setActiveRun(null);
      setConsole(`[网络/执行异常] ${err instanceof Error ? err.message : String(err)}`, "执行失败", "error");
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
    setDockTab("output");
    setRunFeedback();
    setActiveRun(run);
    setConsoleStatus("验证测试中...");

    try {
      const useTestMode = lesson.verifyMode === "test";
      const payloadCode = useTestMode ? buildTestHarness(sourceCode, lesson) : sourceCode;
      const data = await postPlayground(playgroundExecuteUrl, {
        channel: "stable", mode: "debug", edition: rustEdition, crateType: "bin", tests: useTestMode, code: payloadCode
      }, run.signal);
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
          updateChapterHeaderNav(lesson, lessonIndex);
          const msg = [`${data.stdout.trimEnd()}`, "", `[验证通过] 1/1 测试全部通过！`];
          if (completedLessons > prev && lessons[completedLessons]) msg.push(`已解锁第 ${completedLessons + 1} 章：${lessons[completedLessons].title}`);
          if (lessons[lessonIndex + 1]) setNextLessonAction(lessonIndex + 1);
          setConsole(msg.join("\n"), `验证通过${suffix}`, "success");
        } else {
          setPassedTestCases(lesson, [], [cases[0].id]);
          setConsole(`预期输出:\n${expected}\n\n实际输出:\n${actual || "(空)"}\n\n[本章提示] ${lesson.hint}`, "未通过", "warn");
        }
        return;
      }

      const stdout = String(data.stdout || "");
      const stderr = cleanCargoStderr(data.stderr, true);
      const statusMap = new Map();
      for (const m of stdout.matchAll(/^test __rust_forge_verify::(\w+) \.\.\. (ok|FAILED)$/gm)) {
        statusMap.set(m[1], m[2] === "ok");
      }

      if (statusMap.size === 0 && !data.success) {
        const { line, inHarness } = findFirstRustErrorLine(stderr, userLines);
        setRunFeedback(line);
        const hint = explainRustDiagnostic(stderr, inHarness);
        setPassedTestCases(lesson, [], []);
        setConsole([stderr || "编译失败。", hint ? `[诊断提示] ${hint}` : ""].filter(Boolean).join("\n\n"), `编译错误${suffix}`, "error");
        return;
      }

      const passed = [];
      const failed = [];
      const reportLines = [`[#[test] 验证结果 · ${cases.length} 项用例]`];
      for (const tc of cases) {
        const ok = statusMap.get(tc.id) === true;
        if (ok) { passed.push(tc.id); reportLines.push(`  ✓ ${tc.title}`); }
        else { failed.push(tc.id); reportLines.push(`  ✗ ${tc.title}`); }
      }

      setPassedTestCases(lesson, passed, failed);

      if (passed.length === cases.length) {
        const prev = completedLessons;
        completedLessons = Math.max(completedLessons, lessonIndex + 1);
        writeStoredProgress();
        renderProgress();
        renderLevels();
        updateChapterHeaderNav(lesson, lessonIndex);
        reportLines.push("", `全部 ${cases.length}/${cases.length} 项 #[test] 断言通过！`);
        if (forgedLessonIds.has(lesson.id)) reportLines.push("★ 已满足零 Clippy 警告，点亮本章「精锻」徽章！");
        else reportLines.push("提示：点击「Clippy 体检」检查零警告，即可点亮本章「精锻」徽章。");
        if (completedLessons > prev && lessons[completedLessons]) reportLines.push(`已解锁第 ${completedLessons + 1} 章：${lessons[completedLessons].title}`);
        if (lessons[lessonIndex + 1]) setNextLessonAction(lessonIndex + 1);
        setConsole(reportLines.join("\n"), `全部通过${suffix}`, "success");
      } else {
        const failIdx = stdout.indexOf("failures:");
        const detailBlock = failIdx >= 0 ? stdout.slice(failIdx).trim() : "";
        if (detailBlock) reportLines.push("", detailBlock);
        reportLines.push("", `[本章提示] ${lesson.hint}`);
        setConsole(reportLines.join("\n"), `${passed.length}/${cases.length} 通过${suffix}`, "warn");
      }
    } catch (err) {
      if (activeRun !== run) return;
      setActiveRun(null);
      setConsole(`[执行异常] ${err instanceof Error ? err.message : String(err)}`, "执行失败", "error");
    }
  }

  async function runCourseClippy() {
    if (activeRun) return;
    const lesson = getCurrentLesson();
    const sourceCode = codeEditor.value;
    const run = new AbortController();
    setDockTab("clippy");
    setRunFeedback();
    setActiveRun(run);
    setConsoleStatus("Clippy 体检中...");
    clippySummary.hidden = false;
    clippySummary.textContent = "检查中";
    clippySummary.className = "dock-tab-pill";

    try {
      const data = await postPlayground(playgroundClippyUrl, {
        edition: rustEdition, crateType: "bin", code: sourceCode
      }, run.signal);
      if (activeRun !== run) return;
      setActiveRun(null);

      const lints = parseClippyLints(data.stderr);
      const hasError = !data.success || lints.some((l) => l.level === "error");

      if (!hasError && lints.length === 0) {
        clippyCleanLessonIds.add(lesson.id);
        writeStoredProgress();
        const newlyForged = maybeAwardForged(lesson);
        clippySummary.textContent = "0 警告";
        clippySummary.className = "dock-tab-pill is-ok";
        const forgedNow = forgedLessonIds.has(lesson.id);
        clippyResults.innerHTML = `
          <div class="clippy-clean-card">
            <div>
              <strong>Clippy 零警告 · 代码风格极佳！</strong>
              <span>${forgedNow ? (newlyForged ? "★ 恭喜点亮本章「精锻」徽章！" : "★ 本章已获得「精锻」徽章。") : "再去点「提交验证」跑通测试，即可点亮本章「精锻」徽章。"}</span>
            </div>
            <button class="soft-button" id="runClippyInline" type="button">重新体检</button>
          </div>
        `;
        setConsole(
          `[Clippy 体检通过] 0 条警告，写法符合地道 Rust 规范。${forgedNow ? "\n★ 本章「精锻」徽章已点亮！" : ""}`,
          "Clippy 0 警告",
          "success"
        );
      } else {
        clippyCleanLessonIds.delete(lesson.id);
        writeStoredProgress();
        clippySummary.textContent = hasError ? "有错误" : `${lints.length} 建议`;
        clippySummary.className = "dock-tab-pill is-warn";
        const firstLine = lints.find((l) => l.line)?.line;
        setRunFeedback(firstLine);

        clippyResults.innerHTML = lints.length > 0
          ? lints.map((l) => `
              <div class="clippy-lint-card">
                <div class="clippy-lint-head">
                  <strong class="clippy-lint-title">${l.level === "error" ? "错误" : "建议"}：${escapeHtml(l.title)}</strong>
                  ${l.line ? `<button class="link-button" type="button" data-clippy-line="${l.line}">定位第 ${l.line} 行</button>` : ""}
                </div>
                ${l.help ? `<p class="clippy-lint-help">help: ${escapeHtml(l.help)}</p>` : ""}
                ${l.url ? `<a href="${safeExternalUrl(l.url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.72rem;display:inline-block;margin-top:4px;">查看 Clippy 规则说明 ↗</a>` : ""}
              </div>
            `).join("")
          : `<div class="clippy-lint-card"><strong class="clippy-lint-title">编译未通过，请先修复语法错误</strong><p class="clippy-lint-help">${escapeHtml(cleanCargoStderr(data.stderr, true))}</p></div>`;

        setConsole(cleanCargoStderr(data.stderr, true) || "Clippy 发现待改进项。", hasError ? "编译错误" : `Clippy ${lints.length} 条建议`, hasError ? "error" : "warn");
      }
    } catch (err) {
      if (activeRun !== run) return;
      setActiveRun(null);
      clippySummary.textContent = "失败";
      setConsole(`[Clippy 异常] ${err instanceof Error ? err.message : String(err)}`, "体检失败", "error");
    }
  }

  // One-click rustfmt (reusable for course & sandbox)
  async function formatEditor(textarea, lineNode, buttons, onApplied) {
    if (isFormatting || activeRun || activeSandboxRun) return;
    const original = textarea.value;
    if (!original.trim()) return;
    isFormatting = true;
    buttons.forEach((b) => { b.disabled = true; });
    try {
      const data = await postPlayground(playgroundFormatUrl, { code: original, edition: rustEdition });
      if (data.success && typeof data.code === "string") {
        if (data.code !== original) {
          const prevPos = textarea.selectionStart;
          editRange(textarea, 0, original.length, data.code, Math.min(prevPos, data.code.length));
          syncEditorChrome(textarea, lineNode);
          onApplied?.();
        }
        buttons.forEach((b) => {
          b.classList.add("is-formatted");
          const lbl = b.querySelector("[data-format-label]") || b;
          if (lbl.tagName === "SPAN") lbl.textContent = "已格式化";
        });
        window.setTimeout(() => {
          buttons.forEach((b) => {
            b.classList.remove("is-formatted");
            const lbl = b.querySelector("[data-format-label]");
            if (lbl) lbl.textContent = "格式化";
          });
        }, 1400);
      } else {
        setConsoleStatus("代码存在语法错误，无法格式化", "warn");
      }
    } catch {
      setConsoleStatus("rustfmt 服务暂不可用", "warn");
    } finally {
      isFormatting = false;
      buttons.forEach((b) => { b.disabled = Boolean(activeRun || activeSandboxRun); });
    }
  }

  // Sandbox Execution
  function renderSandboxTemplates() {
    sandboxTemplates.innerHTML = `<span class="sandbox-tpl-label">预设模板</span>` +
      SANDBOX_TEMPLATES.map((tpl) => `
        <button class="sandbox-tpl-btn ${tpl.id === activeSandboxTemplateId ? "is-active" : ""}" type="button" data-tpl-id="${tpl.id}">${escapeHtml(tpl.label)}</button>
      `).join("");
  }

  function setSandboxMeta(text, severity = "") {
    sandboxMeta.textContent = text;
    sandboxMeta.className = severity ? `run-meta status-${severity}` : "run-meta";
  }

  async function runSandbox(mode) {
    if (activeSandboxRun) {
      activeSandboxRun.abort();
      activeSandboxRun = null;
      sandboxRunBtn.dataset.running = "false";
      setSandboxMeta("已停止");
      return;
    }
    const run = new AbortController();
    activeSandboxRun = run;
    sandboxRunBtn.dataset.running = "true";
    sandboxTestBtn.disabled = true;
    sandboxClippyBtn.disabled = true;
    setSandboxMeta(mode === "clippy" ? "Clippy 体检中..." : mode === "test" ? "运行 #[test] 中..." : "编译运行中...");

    try {
      const code = sandboxEditor.value;
      const isClippy = mode === "clippy";
      const data = await postPlayground(
        isClippy ? playgroundClippyUrl : playgroundExecuteUrl,
        isClippy
          ? { edition: rustEdition, crateType: "bin", code }
          : { channel: "stable", mode: "debug", edition: rustEdition, crateType: "bin", tests: mode === "test", code },
        run.signal
      );
      if (activeSandboxRun !== run) return;

      const timeStr = parseCompileTime(data.stderr);
      const suffix = timeStr ? ` · ${timeStr}` : "";
      if (isClippy) {
        const lints = parseClippyLints(data.stderr);
        if (data.success && lints.length === 0) {
          sandboxOutput.textContent = "[Clippy 体检通过] 0 条警告，代码风格符合地道 Rust 规范！";
          setSandboxMeta("Clippy 0 警告", "success");
        } else {
          sandboxOutput.textContent = cleanCargoStderr(data.stderr, true) || "Clippy 发现可改进之处。";
          setSandboxMeta(data.success ? `Clippy ${lints.length} 条建议` : "编译错误", data.success ? "warn" : "error");
        }
      } else if (data.success) {
        const warn = cleanCargoStderr(data.stderr, false);
        sandboxOutput.textContent = [data.stdout?.trimEnd(), warn ? `[警告]\n${warn}` : ""].filter(Boolean).join("\n\n") || "(运行完成，无标准输出)";
        setSandboxMeta(`${mode === "test" ? "测试通过" : "运行成功"}${suffix}`, "success");
      } else {
        const err = cleanCargoStderr(data.stderr, true);
        const hint = explainRustDiagnostic(err, false);
        sandboxOutput.textContent = [data.stdout?.trimEnd(), err, hint ? `[诊断提示] ${hint}` : ""].filter(Boolean).join("\n\n");
        setSandboxMeta(`执行失败${suffix}`, "error");
      }
    } catch (err) {
      if (activeSandboxRun !== run) return;
      sandboxOutput.textContent = `[异常] ${err instanceof Error ? err.message : String(err)}`;
      setSandboxMeta("失败", "error");
    } finally {
      if (activeSandboxRun === run) {
        activeSandboxRun = null;
        sandboxRunBtn.dataset.running = "false";
        sandboxTestBtn.disabled = false;
        sandboxClippyBtn.disabled = false;
      }
    }
  }

  // Lesson Loading
  function loadLesson(index) {
    if (!lessons[index] || isLessonLocked(index)) return;
    cancelRun();
    closeChapterPopover({ immediate: true });
    currentLessonIndex = index;
    const lesson = getCurrentLesson();
    const source = draftStore.load(lesson);
    try { localStorage.setItem(lastLessonStorageKey, String(lesson.id)); } catch {}

    if (codeEditor.value !== source) codeEditor.value = source;
    codeEditor.scrollTop = 0;
    codeEditor.scrollLeft = 0;
    syncEditorChrome(codeEditor, editorLines);
    lessonColumn.scrollTop = 0;

    if (focusLessonTitle) focusLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;
    if (answerLessonTitle) answerLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;

    updateChapterHeaderNav(lesson, index);
    renderLevels();
    renderLessonContent(lesson, index);
    renderAnswerContent(lesson);
    renderTestCases(lesson);
    resetClippyPanel(lesson);
    setDockTab("output");
    setRunFeedback();
    const initialMsg = lesson.challengeType === "fix" && source === (lesson.starterCode ?? "")
      ? `修错挑战 (${lesson.expectedStarterError})：先点「运行」直面真实编译器报错，再借助左侧内存图谱修复代码。`
      : "";
    setConsole(initialMsg, source !== (lesson.starterCode ?? "") ? "草稿已恢复" : "等待运行");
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
    const lessonRect = lessonColumn.getBoundingClientRect();
    const practiceRect = practiceColumn.getBoundingClientRect();
    const left = Math.max(10, lessonRect.left);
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
    showAnswer.innerHTML = open ? `${iconCloseSvg}<span>隐藏</span>` : `${iconBookOpenSvg}<span>答案</span>`;
  }

  // Resizable 2-Pane Splitter
  function initPaneSplitter() {
    try {
      const saved = Number(localStorage.getItem(splitStorageKey));
      if (saved >= 32 && saved <= 58) studyGrid.style.setProperty("--left-pane", `${saved}%`);
    } catch {}

    let dragging = false;
    paneSplitter.addEventListener("pointerdown", (e) => {
      dragging = true;
      document.body.classList.add("is-resizing");
      paneSplitter.setPointerCapture(e.pointerId);
    });
    paneSplitter.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = studyGrid.getBoundingClientRect();
      const pct = Math.max(32, Math.min(58, ((e.clientX - rect.left) / rect.width) * 100));
      studyGrid.style.setProperty("--left-pane", `${pct.toFixed(1)}%`);
      syncEditorChrome(codeEditor, editorLines);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove("is-resizing");
      const val = parseFloat(studyGrid.style.getPropertyValue("--left-pane"));
      if (Number.isFinite(val)) {
        try { localStorage.setItem(splitStorageKey, val.toFixed(1)); } catch {}
      }
      syncAnswerDrawerBounds();
    };
    paneSplitter.addEventListener("pointerup", endDrag);
    paneSplitter.addEventListener("pointercancel", endDrag);
  }

  // Focus Mode
  function isFocusOpen() { return Boolean(focusModal && focusModal.matches(":modal")); }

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
      if (focusOpener && typeof focusOpener.focus === "function") focusOpener.focus({ preventScroll: true });
      focusOpener = null;
    };
    if (immediate || matchMedia("(prefers-reduced-motion: reduce)").matches) finalize();
    else {
      focusModal.classList.add("is-closing");
      window.clearTimeout(focusCloseTimer);
      focusCloseTimer = window.setTimeout(finalize, 130);
    }
  }

  // Sheets (Cheatsheet & Confirm)
  function matchesCheatsheetQuery(item, q) {
    if (!q) return true;
    const hay = [
      item.title,
      item.tag,
      item.chapter || "",
      item.code || "",
      item.note || "",
      item.keywords || "",
      ...(item.rows ? item.rows.map((r) => `${r.code} ${r.cause} ${r.fix}`) : [])
    ].join("\n").toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  }

  function renderCheatsheet(category = activeCheatsheetCat, query = cheatsheetQuery) {
    activeCheatsheetCat = category;
    cheatsheetQuery = String(query || "").trim();
    const allCountBadge = cheatsheetTabs?.querySelector(".cheat-tab-count");
    if (allCountBadge) allCountBadge.textContent = String(RUST_CHEATSHEET.length);
    if (cheatsheetSearchClear) cheatsheetSearchClear.hidden = !cheatsheetQuery;

    cheatsheetTabs.querySelectorAll(".cheat-tab").forEach((tab) => {
      const sel = tab.dataset.cat === category;
      tab.classList.toggle("is-active", sel);
      tab.setAttribute("aria-selected", String(sel));
    });

    const qLower = cheatsheetQuery.toLowerCase();
    const scoped = qLower
      ? RUST_CHEATSHEET
      : (category === "all" ? RUST_CHEATSHEET : RUST_CHEATSHEET.filter((i) => i.cat === category));
    const items = qLower ? scoped.filter((i) => matchesCheatsheetQuery(i, qLower)) : scoped;

    if (cheatsheetMatchMeta) {
      if (qLower) {
        cheatsheetMatchMeta.hidden = false;
        cheatsheetMatchMeta.textContent = `全库匹配 ${items.length} 项`;
      } else {
        cheatsheetMatchMeta.hidden = true;
      }
    }

    if (items.length === 0) {
      cheatsheetGrid.innerHTML = `
        <div class="cheat-empty">
          <p>未找到与 <strong>“${escapeHtml(cheatsheetQuery)}”</strong> 相关的速查卡片</p>
          <button class="soft-button" id="cheatResetSearch" type="button">清除搜索条件</button>
        </div>
      `;
      return;
    }

    cheatsheetGrid.innerHTML = items.map((item, idx) => {
      const wideCls = item.wide ? " is-wide" : "";
      const chapterPill = item.chapter ? `<span class="cheat-card-chapter">${escapeHtml(item.chapter)}</span>` : "";
      if (item.kind === "errors" && Array.isArray(item.rows)) {
        const filteredRows = qLower
          ? item.rows.filter((r) => qLower.split(/\s+/).every((p) => `${r.code} ${r.cause} ${r.fix}`.toLowerCase().includes(p)))
          : item.rows;
        const displayRows = filteredRows.length > 0 ? filteredRows : item.rows;
        const rowsHtml = displayRows.map((r) => `
          <div class="cheat-err-row">
            <span class="cheat-err-code">${escapeHtml(r.code)}</span>
            <div class="cheat-err-body">
              <strong>${escapeHtml(r.cause)}</strong>
              <span>${inlineCode(r.fix)}</span>
            </div>
          </div>
        `).join("");
        return `
          <section class="cheat-card is-errors${wideCls}" data-cheat-index="${idx}">
            <div class="cheat-card-top">
              <div class="cheat-card-meta">
                <strong class="cheat-card-title">${escapeHtml(item.title)}</strong>
                <span class="cheat-card-tag is-rose">${escapeHtml(item.tag)}</span>
              </div>
              ${chapterPill}
            </div>
            <div class="cheat-err-grid">${rowsHtml}</div>
            ${item.note ? `<p class="cheat-card-note">${inlineCode(item.note)}</p>` : ""}
          </section>
        `;
      }
      return `
        <section class="cheat-card${wideCls}" data-cheat-index="${idx}">
          <div class="cheat-card-top">
            <div class="cheat-card-meta">
              <strong class="cheat-card-title">${escapeHtml(item.title)}</strong>
              <span class="cheat-card-tag">${escapeHtml(item.tag)}</span>
            </div>
            <div class="cheat-card-actions">
              ${chapterPill}
              <button class="cheat-copy-btn" type="button" aria-label="复制 ${escapeHtml(item.title)} 代码">复制</button>
            </div>
          </div>
          <pre><code>${highlightRust(item.code)}</code></pre>
          ${item.note ? `<p class="cheat-card-note">${inlineCode(item.note)}</p>` : ""}
        </section>
      `;
    }).join("");
    if (cheatsheetBody) cheatsheetBody.scrollTop = 0;
  }

  function openSheet(modal, opener) {
    if (!modal) return;
    closeChapterPopover({ immediate: true });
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
    if (restoreFocus && opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
  }

  function openConfirmSheet({ title, description, confirmLabel, onConfirm, opener }) {
    confirmModalTitle.textContent = title;
    confirmModalDesc.textContent = description;
    btnConfirmAction.textContent = confirmLabel;
    confirmActionHandler = onConfirm;
    openSheet(confirmModal, opener);
  }

  // Theme
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(themeStorageKey, theme); localStorage.setItem("pursuing-coding.theme", theme); } catch {}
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
      document.startViewTransition(() => setTheme(nextTheme)).finished.finally(() => root.classList.remove("is-theme-switching"));
      return;
    }
    root.classList.add("is-theme-fading");
    setTheme(nextTheme);
    window.setTimeout(() => root.classList.remove("is-theme-fading"), 240);
  }

  // Shared Editor Editing Ergonomics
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

  function lineStartAt(value, offset) { return offset ? value.lastIndexOf("\n", offset - 1) + 1 : 0; }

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

  function handleCourseEditorInput() {
    const lesson = getCurrentLesson();
    syncEditorChrome(codeEditor, editorLines);
    if (lesson) {
      draftStore.update(lesson, codeEditor.value);
      renderDraftFeedback();
      updateChapterResetState(lesson);
      updateResetButtonState();
    }
  }

  function makeEditorKeydownHandler(textarea, onInput, onRun, onSubmit) {
    return (event) => {
      if (event.isComposing) return;
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key === "Enter") {
        event.preventDefault();
        if (event.shiftKey && onSubmit) onSubmit();
        else onRun?.();
        return;
      }
      if (mod && event.key === "/") {
        event.preventDefault();
        const { value, selectionStart: start, selectionEnd: end } = textarea;
        const blockStart = lineStartAt(value, start);
        const blockEndIdx = value.indexOf("\n", end);
        const blockEnd = blockEndIdx < 0 ? value.length : blockEndIdx;
        const lines = value.slice(blockStart, blockEnd).split("\n");
        const allCommented = lines.every((l) => !l.trim() || /^\s*\/\//.test(l));
        const updated = lines.map((l) => !l.trim() ? l : allCommented ? l.replace(/^(\s*)\/\/\s?/, "$1") : l.replace(/^(\s*)/, "$1// ")).join("\n");
        editRange(textarea, blockStart, blockEnd, updated, blockStart, blockStart + updated.length);
        onInput();
        return;
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const { value, selectionStart: start, selectionEnd: end } = textarea;
        if (!event.shiftKey && start === end) {
          editRange(textarea, start, end, indent, start + indent.length);
        } else {
          const blockStart = lineStartAt(value, start);
          const blockEndIdx = value.indexOf("\n", end);
          const blockEnd = blockEndIdx < 0 ? value.length : blockEndIdx;
          const lines = value.slice(blockStart, blockEnd).split("\n");
          const updated = lines.map((l) => event.shiftKey ? l.replace(/^ {1,4}/, "") : indent + l).join("\n");
          editRange(textarea, blockStart, blockEnd, updated, blockStart, blockStart + updated.length);
        }
        onInput();
        return;
      }
      if (event.key === "Enter" && textarea.selectionStart === textarea.selectionEnd) {
        const { value, selectionStart: start } = textarea;
        const ls = lineStartAt(value, start);
        const baseIndent = (value.slice(ls, start).match(/^[ \t]*/) || [""])[0];
        const prev = value[start - 1], next = value[start];
        if (prev === "{" && next === "}") {
          event.preventDefault();
          const insert = `\n${baseIndent}${indent}\n${baseIndent}`;
          editRange(textarea, start, start, insert, start + 1 + baseIndent.length + indent.length);
          onInput();
          return;
        }
        if (prev === "{" || prev === "(" || prev === "[") {
          event.preventDefault();
          const insert = `\n${baseIndent}${indent}`;
          editRange(textarea, start, start, insert, start + insert.length);
          onInput();
          return;
        }
        if (baseIndent) {
          event.preventDefault();
          const insert = `\n${baseIndent}`;
          editRange(textarea, start, start, insert, start + insert.length);
          onInput();
          return;
        }
      }
      const pairs = { "{": "}", "(": ")", "[": "]", '"': '"' };
      if (!mod && !event.altKey && pairs[event.key]) {
        const { value, selectionStart: start, selectionEnd: end } = textarea;
        const close = pairs[event.key];
        if (event.key === '"' && start === end && value[start] === '"') {
          event.preventDefault();
          textarea.setSelectionRange(start + 1, start + 1);
          return;
        }
        if (start !== end) {
          event.preventDefault();
          editRange(textarea, start, end, `${event.key}${value.slice(start, end)}${close}`, start + 1, end + 1);
          onInput();
          return;
        }
        const next = value[start] || "";
        if (!next || /[\s)\]},;.]/.test(next)) {
          event.preventDefault();
          editRange(textarea, start, end, `${event.key}${close}`, start + 1);
          onInput();
        }
      }
    };
  }

  function downloadText(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function initFocusModality() {
    const root = document.documentElement;
    const keys = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Escape", "F6"]);
    document.addEventListener("keydown", (e) => { if (keys.has(e.key)) root.classList.add("is-keyboard-nav"); }, true);
    document.addEventListener("pointerdown", () => root.classList.remove("is-keyboard-nav"), true);
  }

  function bindEvents() {
    modeSwitch.addEventListener("click", (e) => {
      const tab = e.target.closest(".mode-tab[data-mode]");
      if (tab) setAppMode(tab.dataset.mode);
    });

    chapterTrigger.addEventListener("click", () => {
      if (chapterPopover.hidden) openChapterPopover();
      else closeChapterPopover();
    });
    prevChapterBtn.addEventListener("click", () => { if (currentLessonIndex > 0) loadLesson(currentLessonIndex - 1); });
    nextChapterBtn.addEventListener("click", () => {
      if (currentLessonIndex + 1 < totalLessons && !isLessonLocked(currentLessonIndex + 1)) loadLesson(currentLessonIndex + 1);
    });

    levelList.addEventListener("click", (e) => {
      const btn = e.target.closest(".level-item[data-lesson-index]");
      if (!btn || btn.disabled) return;
      loadLesson(Number(btn.dataset.lessonIndex));
    });

    document.addEventListener("pointerdown", (e) => {
      if (!chapterPopover.hidden && !chapterPopover.contains(e.target) && !chapterTrigger.contains(e.target)) {
        closeChapterPopover();
      }
    });

    dockTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".dock-tab[data-dock-tab]");
      if (tab) setDockTab(tab.dataset.dockTab);
    });

    toggleDockSize.addEventListener("click", () => {
      practiceColumn.classList.toggle("is-dock-expanded");
      window.setTimeout(() => syncEditorChrome(codeEditor, editorLines), 250);
    });

    clippyResults.addEventListener("click", (e) => {
      if (e.target.closest("#runClippyInline")) { runCourseClippy(); return; }
      const jump = e.target.closest("[data-clippy-line]");
      if (jump) jumpToEditorLine(Number(jump.dataset.clippyLine));
    });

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
      if (e.target.closest("#cheatResetSearch")) {
        if (cheatsheetSearch) cheatsheetSearch.value = "";
        renderCheatsheet(activeCheatsheetCat, "");
        cheatsheetSearch?.focus();
        return;
      }
      const btn = e.target.closest(".cheat-copy-btn");
      if (!btn) return;
      const codeEl = btn.closest(".cheat-card")?.querySelector("pre code");
      if (codeEl && await copyToClipboard(codeEl.textContent)) attachCopyButtonFeedback(btn, "复制");
    });

    cheatsheetTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".cheat-tab[data-cat]");
      if (!tab) return;
      if (cheatsheetQuery) {
        cheatsheetQuery = "";
        if (cheatsheetSearch) cheatsheetSearch.value = "";
      }
      renderCheatsheet(tab.dataset.cat, "");
    });

    cheatsheetSearch?.addEventListener("input", () => {
      renderCheatsheet(activeCheatsheetCat, cheatsheetSearch.value);
    });

    cheatsheetSearchClear?.addEventListener("click", () => {
      if (cheatsheetSearch) cheatsheetSearch.value = "";
      renderCheatsheet(activeCheatsheetCat, "");
      cheatsheetSearch?.focus();
    });

    // Course editor events
    codeEditor.addEventListener("input", handleCourseEditorInput);
    codeEditor.addEventListener("keydown", makeEditorKeydownHandler(codeEditor, handleCourseEditorInput, runMainCode, submitVerification));
    codeEditor.addEventListener("scroll", () => syncLineScroll(codeEditor, editorLines));
    codeEditor.addEventListener("compositionstart", () => codeEditor.closest(".editor-container")?.classList.add("is-composing"));
    codeEditor.addEventListener("compositionend", () => { codeEditor.closest(".editor-container")?.classList.remove("is-composing"); syncEditorChrome(codeEditor, editorLines); });

    // Sandbox editor events
    const onSandboxInput = () => {
      syncEditorChrome(sandboxEditor, sandboxLines);
      try { localStorage.setItem(sandboxStorageKey, sandboxEditor.value); } catch {}
    };
    sandboxEditor.addEventListener("input", onSandboxInput);
    sandboxEditor.addEventListener("keydown", makeEditorKeydownHandler(sandboxEditor, onSandboxInput, () => runSandbox("main"), () => runSandbox("test")));
    sandboxEditor.addEventListener("scroll", () => syncLineScroll(sandboxEditor, sandboxLines, sandboxHighlight));

    sandboxTemplates.addEventListener("click", (e) => {
      const btn = e.target.closest(".sandbox-tpl-btn[data-tpl-id]");
      if (!btn) return;
      const tpl = SANDBOX_TEMPLATES.find((t) => t.id === btn.dataset.tplId);
      if (!tpl) return;
      activeSandboxTemplateId = tpl.id;
      renderSandboxTemplates();
      sandboxEditor.value = tpl.code;
      onSandboxInput();
      sandboxOutput.textContent = "";
      setSandboxMeta(`已加载：${tpl.label}`);
    });

    sandboxRunBtn.addEventListener("click", () => runSandbox("main"));
    sandboxTestBtn.addEventListener("click", () => runSandbox("test"));
    sandboxClippyBtn.addEventListener("click", () => runSandbox("clippy"));
    sandboxFormatBtn.addEventListener("click", () => formatEditor(sandboxEditor, sandboxLines, [sandboxFormatBtn], onSandboxInput));
    sandboxDownloadBtn.addEventListener("click", () => downloadText("sandbox.rs", sandboxEditor.value));
    sandboxClearBtn.addEventListener("click", () => { sandboxOutput.textContent = ""; setSandboxMeta("已清空"); });

    runButtons.forEach((btn) => btn.addEventListener("click", () => {
      if (activeRun) { cancelRun(); setConsoleStatus("已停止等待"); }
      else runMainCode();
    }));

    formatButtons.forEach((btn) => btn.addEventListener("click", () => formatEditor(codeEditor, editorLines, [...formatButtons], handleCourseEditorInput)));
    runClippyBtn.addEventListener("click", runCourseClippy);
    focusClippy?.addEventListener("click", runCourseClippy);
    submitTask.addEventListener("click", submitVerification);
    focusSubmit?.addEventListener("click", submitVerification);

    nextLessonButton.addEventListener("click", () => {
      const idx = Number(nextLessonButton.dataset.lessonIndex);
      if (Number.isInteger(idx) && lessons[idx]) loadLesson(idx);
    });

    locateButtons.forEach((btn) => btn.addEventListener("click", () => { if (errorLine) jumpToEditorLine(errorLine); }));
    document.querySelector("#clearConsole").addEventListener("click", () => { setRunFeedback(); setConsole("", "已清空"); });
    document.querySelector("#downloadCode").addEventListener("click", () => downloadText(`chapter-${String(getCurrentLesson().id).padStart(2, "0")}.rs`, codeEditor.value));
    document.querySelector("#downloadDrafts").addEventListener("click", () => {
      const lesson = getCurrentLesson();
      const { sources } = draftStore.status(lesson, codeEditor.value);
      downloadText(`chapter-${String(lesson.id).padStart(2, "0")}-drafts.rs`, sources.map((s, i) => `// === Version ${i + 1} ===\n${s}`).join("\n\n"));
    });

    themeToggle.addEventListener("click", () => toggleThemeSmoothly(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    showAnswer.addEventListener("click", () => setAnswerDrawer(!answerDrawer.classList.contains("is-open")));
    closeAnswer.addEventListener("click", () => setAnswerDrawer(false));

    copyAnswerBtn.addEventListener("click", async () => {
      if (await copyToClipboard(getCurrentLesson()?.answerCode || "")) attachCopyButtonFeedback(copyAnswerBtn, "复制代码");
    });

    applyAnswerBtn.addEventListener("click", () => {
      const code = getCurrentLesson()?.answerCode || "";
      editRange(codeEditor, 0, codeEditor.value.length, code, 0);
      handleCourseEditorInput();
      setAnswerDrawer(false);
      setConsoleStatus("已填入参考实现");
    });

    focusCode.addEventListener("click", () => setFocusMode(!isFocusOpen()));
    document.querySelector("#closeFocus").addEventListener("click", () => setFocusMode(false));
    focusModal.addEventListener("cancel", (e) => { e.preventDefault(); setFocusMode(false); });
    focusModal.addEventListener("click", (e) => { if (e.target === focusModal) setFocusMode(false); });

    btnCheatsheet.addEventListener("click", () => {
      if (cheatsheetSearch) cheatsheetSearch.value = cheatsheetQuery;
      renderCheatsheet(activeCheatsheetCat, cheatsheetQuery);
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
        description: "将清空全部 28 章的通关记录、精锻徽章与代码草稿，从第 1 章重新开始。",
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
          clippyCleanLessonIds = new Set();
          forgedLessonIds = new Set();
          completedLessons = 0;
          writeStoredProgress();
          renderProgress();
          loadLesson(0);
          setConsole("已清除全部草稿、通关记录与精锻徽章。", "已重置");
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
        if (!chapterPopover.hidden) { e.preventDefault(); closeChapterPopover(); return; }
        if (activeSheet === cheatsheetModal && document.activeElement === cheatsheetSearch && cheatsheetSearch.value) {
          e.preventDefault();
          cheatsheetSearch.value = "";
          renderCheatsheet(activeCheatsheetCat, "");
          return;
        }
        if (activeSheet) { e.preventDefault(); closeSheet(activeSheet); return; }
        if (answerDrawer.classList.contains("is-open")) { e.preventDefault(); setAnswerDrawer(false); return; }
      }
      if (e.key === "Tab" && activeSheet) {
        const focusables = [...activeSheet.querySelectorAll("button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])")].filter((el) => !el.hidden);
        if (focusables.length) {
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    });

    window.addEventListener("resize", () => {
      syncModeThumb();
      positionChapterPopover();
      syncAnswerDrawerBounds();
      syncLineScroll(codeEditor, editorLines);
      if (appMode === "sandbox") syncLineScroll(sandboxEditor, sandboxLines, sandboxHighlight);
    });
  }

  function init() {
    initFocusModality();
    readStoredProgress();
    draftStore = RustDrafts.create(lessons, progressResetId, renderDraftFeedback);

    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    initPaneSplitter();

    if (typeof EditorCaret !== "undefined") {
      EditorCaret.attach(codeEditor, document.querySelector("#editorHighlight"));
      EditorCaret.attach(sandboxEditor, sandboxHighlight);
    }

    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const shortcuts = document.querySelector("#footerShortcuts");
    if (shortcuts && !isMac) shortcuts.textContent = "Ctrl+Enter 运行 · Ctrl+Shift+Enter 验证 · Ctrl+/ 注释";

    // Init sandbox editor
    renderSandboxTemplates();
    let savedSandbox = "";
    try { savedSandbox = localStorage.getItem(sandboxStorageKey) || ""; } catch {}
    sandboxEditor.value = savedSandbox || SANDBOX_TEMPLATES[0].code;
    syncEditorChrome(sandboxEditor, sandboxLines);

    renderProgress();
    bindEvents();
    requestAnimationFrame(syncModeThumb);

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
