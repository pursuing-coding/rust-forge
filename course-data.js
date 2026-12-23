// rust-forge 28-chapter progressive Rust curriculum (Edition 2024)
(() => {
  window.RUST_LESSONS = [
    // =========================================================================
    // 阶段 1 · 语言基础与表达式（1–5）
    // =========================================================================
    {
      id: 1,
      stage: 1,
      title: "第一段 Rust 程序",
      difficulty: "基础",
      estimatedMinutes: 8,
      verifyMode: "stdout",
      expectedStdout: "Hello, Rust World!",
      goals: [
        "认识可执行程序入口 fn main() 与编译期强检查理念",
        "用 println! 宏输出文本，理解感叹号 ! 与占位符 {} / {:?} 的区别",
        "学会阅读 rustc 编译器报错与 help 建议，独立运行并核对输出"
      ],
      hint: "在 main 函数花括号内调用 println!(\"Hello, Rust World!\");，注意英文双引号、感叹号和末尾分号。",
      hints: [
        "在 fn main() { ... } 内部删除注释，写一条 println!(...) 调用语句。",
        "严格核对目标字符串：Hello, Rust World!（H/R/W 大写，英文逗号后有一个空格，末尾是英文感叹号）。",
        "别忘了 println! 末尾的感叹号 !（它是宏）以及整条语句末尾的英文分号 ;。"
      ],
      solutionNotes: [
        "println! 是宏而非普通函数，编译期就会校验格式串中的 {} 数量与参数类型是否完全匹配。",
        "标准输出自带换行符 \\n；如需不换行输出可用 print!，打印调试结构则用 println!(\"{x:?}\")。"
      ],
      think: {
        question: "为什么 println! 后面带一个感叹号 !，而不是普通函数 println()？",
        answer: "在 Rust 中，带 ! 表示宏（macro）而非普通函数。普通函数的参数个数和类型必须在签名里写死，而 println! 既支持可变数量参数，又会在编译期把格式字符串拆解校验——一旦占位符和参数对不上，编译阶段就会直接拦截，绝不把格式崩溃留到线上。"
      },
      sources: [
        { title: "The Rust Book: Hello, World!", url: "https://doc.rust-lang.org/book/ch01-02-hello-world.html" },
        { title: "Rust by Example: 格式化输出", url: "https://doc.rust-lang.org/rust-by-example/hello/print.html" }
      ],
      tutorial: `### 认识 Rust 程序的起点

Rust 是一门**提前编译（AOT）**的系统级语言：源码先经过编译器 \`rustc\` 检查语法、类型与内存安全，再生成零运行时、零 GC 的原生可执行程序。每个可执行程序都固定从 \`fn main()\` 启动。

\`\`\`rust
fn main() {
    let lang = "Rust";
    let edition = 2024;
    // 支持按顺序替换 {}，也支持直接把变量名写进花括号 {lang}
    println!("你好，{lang}！（Edition {}）", edition);
}
\`\`\`

### 常用格式化占位符速览

| 占位符 | 含义 | 适用示例 |
| --- | --- | --- |
| \`{}\` 或 \`{var}\` | 面向用户的标准输出（\`Display\`） | 文本、数字、布尔值 |
| \`{:?}\` 或 \`{:#?}\` | 开发者调试输出（\`Debug\`，\`#\` 表示缩进美化） | 数组、结构体、\`Vec\`、\`Option\` |
| \`{:.2}\` | 浮点保留 2 位小数 | 金额、百分比统计 |

- 每条语句以英文分号 \`;\` 结尾；\`//\` 开启单行注释，编译器会忽略注释内容。
- 在本机工程中通常用 \`cargo run\` 管理依赖和构建；本平台已直连官方 Rust Playground（Edition 2024），点击右侧「运行」即可执行真实 \`rustc\` 编译。

> [!TIP] 编译器是你的结对搭档
> Rust 的报错信息会精确标出行列、原因代码（如 \`E0308\`）并附带 \`help:\` 修复建议。遇到一连串报错时，**永远先修第一条**——后面往往都是连锁反应。

> [!WARN] 新手最容易踩的 3 个小坑
> 1. 漏写 \`println!\` 的感叹号 \`!\`（写成 \`println(...)\` 会报找不到函数）。
> 2. 误用中文全角引号 \`“”\`、中文逗号 \`，\` 或中文分号 \`；\`。
> 3. 字符串拼写或大小写与期望差一个字符（例如漏掉逗号后的空格）。

### 实战挑战

在 \`TODO\` 处补充一条输出语句，使程序在标准输出精确打印下面这一行（核对大小写、逗号、空格与感叹号）：

\`\`\`text
Hello, Rust World!
\`\`\``,
      starterCode: `fn main() {
    // TODO: 输出 Hello, Rust World!
}
`,
      answerCode: `fn main() {
    println!("Hello, Rust World!");
}
`,
      testCases: [
        {
          id: "stdout_hello",
          title: "精确输出欢迎语",
          preview: "期望标准输出: Hello, Rust World!"
        }
      ]
    },
    {
      id: 2,
      stage: 1,
      title: "变量、不可变默认与遮蔽",
      difficulty: "基础",
      estimatedMinutes: 10,
      verifyMode: "test",
      goals: [
        "理解 Rust 变量默认不可变（immutable），以及何时显式添加 mut",
        "区分可变修改（let mut）、变量遮蔽（shadowing）与编译期常量（const）",
        "掌握显式数值转换 as 与 format! 精度格式化"
      ],
      hint: "u32 与 f64 不能直接相乘，先写 qty as f64；format_bill 中用 {:.2} 保留两位小数。",
      hints: [
        "compute_total 中先将 u32 显式转换为 f64：(qty as f64) * unit_price，末尾不写分号直接作为返回值。",
        "format_bill 中先用 let total = compute_total(qty, unit_price); 复用计算逻辑。",
        "使用 format!(\"{item} x{qty} = {total:.2}\") 构造带两位小数的 String 返回。"
      ],
      solutionNotes: [
        "format! 与 println! 语法完全一致，但它不会打印到控制台，而是返回一个拥有所有权的 String。",
        "使用内联插值 {total:.2}（Rust 1.58+ / Edition 2024 惯用写法）比传统位置参数更紧凑，也能零警告通过 Clippy。"
      ],
      think: {
        question: "既然加个 mut 就能改值，为什么 Rust 要默认让变量不可变？",
        answer: "默认不可变把“意外改坏共享状态”的隐患降到最低：阅读代码时凡是没标 mut 的绑定，你就知道它的值在作用域内绝不会变；需要修改时显式写 let mut，既是给编译器的信号，也是给未来维护者的清晰契约。"
      },
      sources: [
        { title: "The Rust Book: 变量与可变性", url: "https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html" },
        { title: "Rust std: format! 宏文档", url: "https://doc.rust-lang.org/std/macro.format.html" }
      ],
      tutorial: `### 默认不可变，显式声明 \`mut\`

在大多数主流语言中变量默认可变，而 Rust 反其道而行之：\`let\` 绑定的变量默认**不可变**；只有明确写上 \`mut\`，才允许重新赋值。

\`\`\`rust
const TAX_RATE: f64 = 0.08;        // 常量必须显式标注类型，编译期内联
let price: f64 = 12.5;             // 默认不可变，类型也可由编译器推导
let mut count: u32 = 1;            // 显式可变
count += 2;

let raw = "  42 ";
let raw = raw.trim();              // 遮蔽：复用同名，仍为 &str
let raw: u32 = raw.parse().unwrap(); // 再次遮蔽：把类型安全转换为 u32！
let total = (count as f64) * price * (1.0 + TAX_RATE);
println!("raw={raw}, total={total:.2}");
\`\`\`

### \`mut\`、遮蔽（Shadowing）与 \`const\` 对比

| 维度 | \`let mut x\` | 再次 \`let x\`（遮蔽） | \`const MAX: u32\` |
| --- | --- | --- | --- |
| 能否修改值 | 可以原地重赋 | 创建全新同名绑定 | 永不可变 |
| 能否改变类型 | 不行（类型锁死） | **可以**（如 \`&str\` -> \`usize\`） | 不适用 |
| 后续可变性 | 依然可变 | 默认恢复不可变 | 编译期常量 |
| 适用场景 | 累加器、状态更新 | 数据清洗与类型转换管线 | 全局配置上限、税率 |

> [!WARN] Rust 拒绝一切隐式数值转换（\`E0277\`）
> 写 \`qty * unit_price\`（\`u32 * f64\`）不会像 C/Python 那样悄悄提升类型，而是直接报 \`E0277: cannot multiply u32 by f64\`。必须显式写 \`(qty as f64) * unit_price\`（或无损转换 \`f64::from(qty)\`），彻底杜绝隐式截断与符号位 Bug。

> [!TIP] 数字字面量可读性技巧
> 大数字支持用下划线分隔（如 \`1_000_000\`），也可以直接附加类型后缀（如 \`0u32\`、\`100_i64\`），让类型意图一目了然。

### 实战挑战

补全下面两个函数：
1. \`compute_total(qty: u32, unit_price: f64) -> f64\`：返回总价 \`(qty as f64) * unit_price\`。
2. \`format_bill(item: &str, qty: u32, unit_price: f64) -> String\`：返回格式为 \`"商品 x数量 = 金额"\` 的字符串，金额保留 **2 位小数**（使用 \`format!("{item} x{qty} = {total:.2}")\`）。

\`\`\`text
format_bill("Rust Book", 2, 39.5)  =>  "Rust Book x2 = 79.00"
\`\`\``,
      starterCode: `fn compute_total(qty: u32, unit_price: f64) -> f64 {
    // TODO: 将 qty 转为 f64 后与 unit_price 相乘并返回
    0.0
}

fn format_bill(item: &str, qty: u32, unit_price: f64) -> String {
    // TODO: 调用 compute_total，并用 format! 拼出 "item xqty = 金额(2位小数)"
    let _ = (item, qty, unit_price);
    String::new()
}

fn main() {
    println!("{}", format_bill("Rust Book", 2, 39.5));
}
`,
      answerCode: `fn compute_total(qty: u32, unit_price: f64) -> f64 {
    (qty as f64) * unit_price
}

fn format_bill(item: &str, qty: u32, unit_price: f64) -> String {
    let total = compute_total(qty, unit_price);
    format!("{item} x{qty} = {total:.2}")
}

fn main() {
    println!("{}", format_bill("Rust Book", 2, 39.5));
}
`,
      testCases: [
        {
          id: "case_basic_bill",
          title: "常规账单格式化",
          preview: 'assert_eq!(format_bill("Rust Book", 2, 39.5), "Rust Book x2 = 79.00");',
          code: 'assert_eq!(format_bill("Rust Book", 2, 39.5), "Rust Book x2 = 79.00");'
        },
        {
          id: "case_zero_qty",
          title: "数量为 0",
          preview: 'assert_eq!(format_bill("Coffee", 0, 18.25), "Coffee x0 = 0.00");',
          code: 'assert_eq!(format_bill("Coffee", 0, 18.25), "Coffee x0 = 0.00");'
        },
        {
          id: "case_decimal_precision",
          title: "浮点总价精度",
          preview: "assert!((compute_total(3, 2.5) - 7.5).abs() < 1e-9);",
          code: 'assert!((compute_total(3, 2.5) - 7.5).abs() < 1e-9);\nassert_eq!(format_bill("Tea", 3, 2.5), "Tea x3 = 7.50");'
        }
      ]
    },
    {
      id: 3,
      stage: 1,
      title: "标量、元组与定长数组",
      difficulty: "基础",
      estimatedMinutes: 10,
      verifyMode: "test",
      goals: [
        "熟悉有符号/无符号整数、usize、f64 与 4 字节 Unicode char",
        "用元组（Tuple）组合多种类型并借助模式解构优雅取值",
        "理解定长数组 [T; N] 的栈上连续布局、安全边界检查与防溢出意识"
      ],
      hint: "把 min 和 max 都初始化为 scores[0]，遍历 scores 更新最小、最大与总和，最后用 (sum as f64) / (scores.len() as f64) 计算均值。",
      hints: [
        "用 scores[0] 初始化 let mut min 和 let mut max，确保全负数数组也能算出正确极值。",
        "累加和建议用 let mut sum: i64 = 0; 并在循环内 sum += s as i64，避免多个大 i32 相加发生溢出。",
        "最后返回三元组 (min, max, (sum as f64) / (scores.len() as f64))。"
      ],
      solutionNotes: [
        "使用 i64 累加 i32 元素是系统编程的好习惯，可防止 4 个接近 i32::MAX 的分数求和时在 debug 模式触发溢出 panic。",
        "数组 [i32; 4] 完全位于栈上且元素实现了 Copy，直接 for s in scores 遍历不会触发堆分配。"
      ],
      think: {
        question: "如果用下标访问数组 scores[10] 超出长度，Rust 与 C/C++ 有什么本质不同？",
        answer: "C/C++ 越界读取属于未定义行为（UB），可能悄悄读出相邻栈帧的敏感数据或触发难以复现的崩溃；Rust 会在运行期做边界检查并立刻 panic，宁可安全中止也不允许越界读写内存。如果想避免 panic，则应使用返回 Option 的 scores.get(10)。"
      },
      sources: [
        { title: "The Rust Book: 数据类型", url: "https://doc.rust-lang.org/book/ch03-02-data-types.html" },
        { title: "Rust std: 定长数组 primitive array", url: "https://doc.rust-lang.org/std/primitive.array.html" }
      ],
      tutorial: `### 标量类型速览

- **整数**：有符号 \`i8 / i16 / i32（默认）/ i64 / i128 / isize\`；无符号 \`u8 / u16 / u32 / u64 / u128 / usize\`（集合长度与下标统一用 \`usize\`）。
- **浮点与布尔**：\`f64\`（默认双精度）、\`f32\`、\`bool\`。
- **字符 \`char\`**：固定占 **4 字节**（Unicode 标量值），用单引号包裹，可直接装下 \`'A'\`、\`'中'\`、\`'🦀'\`（与 C 的 1 字节 \`char\` 完全不同）。

### 两大栈上复合类型：元组 vs 定长数组

| 复合类型 | 语法示例 | 元素类型 | 访问方式 | 适用场景 |
| --- | --- | --- | --- | --- |
| 元组（Tuple） | \`(i32, i32, f64)\` | 允许各不相同 | 解构 \`let (a, b, c) = t;\` 或 \`t.0\` | 函数一次返回多项关联结果 |
| 定长数组（Array） | \`[i32; 4]\` | 必须全部相同 | \`arr[i]\`（越界 panic）或 \`arr.get(i)\` | 编译期长度已知的固定数据块 |

\`\`\`rust
let point: (i32, &str) = (10, "origin");
let (x, label) = point;

let scores: [i32; 4] = [80, 92, 76, 88];
let zeros = [0; 4]; // 快速填充 [0, 0, 0, 0]
println!("x={x}, label={label}, safe={:?}, zeros={zeros:?}", scores.get(10));
\`\`\`

> [!WARN] 整数溢出保护机制
> Debug 模式下整数溢出会立刻 \`panic\` 暴露 Bug；Release 模式下默认按二进制补码回绕。若业务明确需要防溢出，请使用标准库自带的 \`checked_add\`、\`saturating_add\` 或宽一位的 \`i64\` 累加。

> [!TIP] 初始化极值的安全习惯
> 求数组最小/最大值时，直接用首个元素 \`scores[0]\` 初始化，比硬编码 \`0\` 或 \`9999\` 更稳健——即使数组全是负数（如 \`[-10, -4, -8, -2]\`）也能算对。

### 实战挑战

实现 \`stats_tuple(scores: [i32; 4]) -> (i32, i32, f64)\`，接收 4 个整数，返回三元组 \`(最小值, 最大值, 平均值)\`。

\`\`\`text
stats_tuple([80, 92, 76, 88])  =>  (76, 92, 84.0)
\`\`\``,
      starterCode: `fn stats_tuple(scores: [i32; 4]) -> (i32, i32, f64) {
    // TODO: 计算 scores 的 (最小值, 最大值, 平均值)
    let _ = scores;
    (0, 0, 0.0)
}

fn main() {
    let (min, max, avg) = stats_tuple([80, 92, 76, 88]);
    println!("min={min}, max={max}, avg={avg}");
}
`,
      answerCode: `fn stats_tuple(scores: [i32; 4]) -> (i32, i32, f64) {
    let mut min = scores[0];
    let mut max = scores[0];
    let mut sum: i64 = 0;
    for s in scores {
        if s < min {
            min = s;
        }
        if s > max {
            max = s;
        }
        sum += s as i64;
    }
    (min, max, (sum as f64) / (scores.len() as f64))
}

fn main() {
    let (min, max, avg) = stats_tuple([80, 92, 76, 88]);
    println!("min={min}, max={max}, avg={avg}");
}
`,
      testCases: [
        {
          id: "case_positive",
          title: "常规正数分数",
          preview: "stats_tuple([80, 92, 76, 88]) == (76, 92, 84.0)",
          code: "let (min, max, avg) = stats_tuple([80, 92, 76, 88]);\nassert_eq!((min, max), (76, 92));\nassert!((avg - 84.0).abs() < 1e-9);"
        },
        {
          id: "case_negative",
          title: "全负数温度",
          preview: "stats_tuple([-10, -4, -8, -2]) == (-10, -2, -6.0)",
          code: "let (min, max, avg) = stats_tuple([-10, -4, -8, -2]);\nassert_eq!((min, max), (-10, -2));\nassert!((avg - (-6.0)).abs() < 1e-9);"
        },
        {
          id: "case_fractional_avg",
          title: "带小数的均值",
          preview: "stats_tuple([1, 2, 3, 4]) == (1, 4, 2.5)",
          code: "let (min, max, avg) = stats_tuple([1, 2, 3, 4]);\nassert_eq!((min, max), (1, 4));\nassert!((avg - 2.5).abs() < 1e-9);"
        }
      ]
    },
    {
      id: 4,
      stage: 1,
      title: "表达式、分支与循环",
      difficulty: "基础",
      estimatedMinutes: 12,
      verifyMode: "test",
      goals: [
        "理解 Rust「一切皆表达式」的风格，区分语句与表达式",
        "用 if / else 表达式与区间 contains 安全编写多分支逻辑",
        "分清 for、while、loop 的选型以及半开区间 .. 与闭区间 ..="
      ],
      hint: "grade_label 先拦截 < 0 || > 100；sum_multiples 用 for i in 1..=n 判断 i % 3 == 0 || i % 5 == 0。",
      hints: [
        "grade_label 中先判断 !(0..=100).contains(&score)（或 score < 0 || score > 100）返回 \"invalid\"，再按分数从高到低分支。",
        "因为整个 if / else if / else 都是表达式，每个分支最后不加分号就会自动作为函数返回值。",
        "sum_multiples 使用闭区间 for i in 1..=n（当 n == 0 时区间为空，循环自动执行 0 次并返回 0）。"
      ],
      solutionNotes: [
        "(0..=100).contains(&score) 比手写 score >= 0 && score <= 100 更贴近数学区间语义，也受 Clippy 推荐。",
        "在 1..=n 上，如果 n == 0，区间起点大于终点，Rust 会安全视为空区间而不进入循环。"
      ],
      think: {
        question: "Rust 里为什么没有 C/Java/JS 的三元运算符 condition ? a : b？",
        answer: "因为 Rust 的 if 本身就是表达式，直接写 let x = if cond { a } else { b }; 就能求值并返回，既有完整代码块能力又可读性更强，完全不需要额外引入一套三元运算符语法。"
      },
      sources: [
        { title: "The Rust Book: 控制流", url: "https://doc.rust-lang.org/book/ch03-05-control-flow.html" },
        { title: "Rust std: 闭区间 RangeInclusive", url: "https://doc.rust-lang.org/std/ops/struct.RangeInclusive.html" }
      ],
      tutorial: `### 一切皆表达式（Expression-Oriented）

在 Rust 中，\`if\`、\`match\`、\`loop\` 甚至一对普通花括号 \`{ ... }\` 都能求值并直接赋给变量：

\`\`\`rust
let status = if score >= 60 { "pass" } else { "fail" };

let padded = {
    let base = 40;
    base + 2 // 末尾无分号：作为整个块的求值结果 42
};
\`\`\`

- \`if\` 的条件必须是严格的 \`bool\`（写 \`if count\` 会直接报错，杜绝隐式真假值陷阱）。
- 参与赋值的 \`if / else\` **所有分支必须产出同一类型**，否则触发 \`E0308\`。

### 三种循环怎么选？

| 循环结构 | 适用场景 | 特色能力 |
| --- | --- | --- |
| \`for i in 1..=n\` | 遍历区间、数组、集合（**首选**） | 零越界风险；\`1..5\` 不含 5，\`1..=5\` 包含 5 |
| \`while cond\` | 迭代次数未知、依赖状态条件 | 条件为 \`false\` 时自然退出 |
| \`loop\` | 重试循环、事件主循环 | 支持 \`break value;\` 带值返回，还可用 \`'outer:\` 标签跳出多层循环 |

\`\`\`rust
let mut sum = 0;
for i in 1..=5 {
    sum += i;
}
\`\`\`

> [!WARN] \`if\` 赋值必须配齐 \`else\`
> 如果写成 \`let tag = if ok { "yes" };\` 而缺少 \`else\`，编译器会判定缺少的分支返回 \`()\`，与 \`&str\` 类型冲突（\`E0308\`）。

> [!TIP] 善用区间方法 \`.contains(&x)\`
> 判断数字是否落在合法区间时，\`(0..=100).contains(&score)\` 清晰直观，几乎不可能把 \`<\` 和 \`<=\` 写反。

### 实战挑战

实现以下两个函数：
1. \`grade_label(score: i32) -> &'static str\`：
   - 不在 \`0..=100\` 返回 \`"invalid"\`
   - \`90..=100\` 返回 \`"A"\`，\`80..=89\` 返回 \`"B"\`，\`60..=79\` 返回 \`"C"\`，\`0..=59\` 返回 \`"F"\`
2. \`sum_multiples(n: u32) -> u32\`：返回 \`1..=n\` 中所有能被 **3 或 5** 整除的整数之和（\`n == 0\` 返回 \`0\`）。`,
      starterCode: `fn grade_label(score: i32) -> &'static str {
    // TODO: 按成绩区间返回 "invalid" / "A" / "B" / "C" / "F"
    let _ = score;
    ""
}

fn sum_multiples(n: u32) -> u32 {
    // TODO: 返回 1..=n 中所有 3 或 5 的倍数之和
    let _ = n;
    0
}

fn main() {
    println!("85 => {}, sum(10) => {}", grade_label(85), sum_multiples(10));
}
`,
      answerCode: `fn grade_label(score: i32) -> &'static str {
    if !(0..=100).contains(&score) {
        "invalid"
    } else if score >= 90 {
        "A"
    } else if score >= 80 {
        "B"
    } else if score >= 60 {
        "C"
    } else {
        "F"
    }
}

fn sum_multiples(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        if i % 3 == 0 || i % 5 == 0 {
            total += i;
        }
    }
    total
}

fn main() {
    println!("85 => {}, sum(10) => {}", grade_label(85), sum_multiples(10));
}
`,
      testCases: [
        {
          id: "case_grade_bounds",
          title: "成绩等级与边界值",
          preview: 'grade_label(100)=="A", 90=>"A", 80=>"B", 60=>"C", 59=>"F"',
          code: 'assert_eq!(grade_label(100), "A");\nassert_eq!(grade_label(90), "A");\nassert_eq!(grade_label(89), "B");\nassert_eq!(grade_label(80), "B");\nassert_eq!(grade_label(60), "C");\nassert_eq!(grade_label(59), "F");\nassert_eq!(grade_label(0), "F");'
        },
        {
          id: "case_grade_invalid",
          title: "非法成绩拦截",
          preview: 'grade_label(-1)=="invalid", grade_label(101)=="invalid"',
          code: 'assert_eq!(grade_label(-1), "invalid");\nassert_eq!(grade_label(101), "invalid");'
        },
        {
          id: "case_multiples",
          title: "3 与 5 的倍数求和",
          preview: "sum_multiples(0)==0, sum_multiples(10)==33, sum_multiples(15)==60",
          code: "assert_eq!(sum_multiples(0), 0);\nassert_eq!(sum_multiples(10), 33);\nassert_eq!(sum_multiples(15), 60);"
        }
      ]
    },
    {
      id: 5,
      stage: 1,
      title: "函数、尾表达式与素数判定",
      difficulty: "基础",
      estimatedMinutes: 12,
      verifyMode: "test",
      goals: [
        "掌握显式函数签名、单元类型 () 与隐式尾表达式返回值",
        "用提前 return 写扁平的守卫条件（Guard Clause）",
        "写出防乘法溢出的试除法素数判定，完成阶段 1 综合演练"
      ],
      hint: "is_prime 先处理 n < 2 返回 false，再用 while d <= n / d 检查因子；clamp_and_scale 可用 if 裁剪或直接 value.clamp(min, max) * factor。",
      hints: [
        "clamp_and_scale 中先将 value 限制到 [min, max]（手写 if/else 或调用 value.clamp(min, max)），再乘以 factor 作为尾表达式返回。",
        "is_prime 先用守卫条件拦截 if n < 2 { return false; }。",
        "试除循环用 while d <= n / d 检查整除（n % d == 0 或 Edition 2024 新方法 n.is_multiple_of(d)），未找到因子则在末尾返回 true。"
      ],
      solutionNotes: [
        "Rust 1.87+ / Edition 2024 为整数新增了 n.is_multiple_of(d)，语义比 n % d == 0 更清晰，也是 Clippy 的地道推荐。",
        "用 while d <= n / d 替代 d * d <= n 可以彻底避免当 n 接近 u32::MAX 时 d * d 溢出导致死循环。"
      ],
      think: {
        question: "函数最后一行多写了一个分号 ; 会导致什么编译报错？",
        answer: "加上分号后，表达式就变成了语句，函数块求值类型会退化为单元类型 ()（类似其他语言的 void）。rustc 会立即报 E0308 mismatched types（期望函数签名里的返回类型，实际找到 ()），并在 help 里直接指出「remove this semicolon」。"
      },
      sources: [
        { title: "The Rust Book: 函数", url: "https://doc.rust-lang.org/book/ch03-03-how-functions-work.html" },
        { title: "Rust std: Ord::clamp 方法", url: "https://doc.rust-lang.org/std/cmp/trait.Ord.html#method.clamp" }
      ],
      tutorial: `### 尾表达式与单元类型 \`()\`

Rust 要求函数必须显式写明参数类型与返回类型（\`-> T\`）——这样阅读者不用钻进函数体，光看签名就能掌握完整契约。函数体最后一个**不带分号**的表达式就是返回值：

\`\`\`rust
fn double(x: i32) -> i32 {
    x * 2      // ✅ 表达式：求值结果 i32 直接返回
    // x * 2;  // ❌ 语句：值被丢弃，块类型为 () -> 报 E0308
}
\`\`\`

如果函数不写 \`-> T\`，它的默认返回类型是空元组 \`()\`（称为**单元类型 unit**）。

### 提前 \`return\` 守卫 vs 尾表达式

| 位置 | 惯用写法 | 原因 |
| --- | --- | --- |
| 函数开头异常/边界拦截 | \`if n < 2 { return false; }\` | 提前退出，主流程保持平直不嵌套 |
| 函数末尾正常返回 | \`clamped * factor\`（不写 \`return\` 与 \`;\`） | 简洁地道，Clippy 会提示去掉多余的尾部 \`return\` |

\`\`\`rust
fn is_even_positive(n: i32) -> bool {
    if n <= 0 {
        return false; // 守卫条件提前退出
    }
    n % 2 == 0        // 尾表达式直接返回
}
\`\`\`

> [!WARN] 试除法里的乘法溢出细节
> 判断素数时，若循环条件写成 \`while d * d <= n\`，一旦 \`n\` 接近 \`u32::MAX\`，\`d * d\` 会发生整数溢出！改写为 \`while d <= n / d\` 在数学上完全等价，且永远安全。

> [!TIP] 试试 Clippy 的地道建议
> 写完提交后，不妨点一下底部的「Clippy 体检」：在 Rust Edition 2024 中，Clippy 会教你认识像 \`n.is_multiple_of(d)\` 这样的现代标准库写法。

### 实战挑战

实现以下两个函数：
1. \`clamp_and_scale(value: i32, min: i32, max: i32, factor: i32) -> i32\`：先将 \`value\` 限制在 \`[min, max]\` 区间内，再乘以 \`factor\`。
2. \`is_prime(n: u32) -> bool\`：判断 \`n\` 是否为质数（\`0\` 和 \`1\` 返回 \`false\`，\`2\` 返回 \`true\`）。`,
      starterCode: `fn clamp_and_scale(value: i32, min: i32, max: i32, factor: i32) -> i32 {
    // TODO: 将 value 限制在 [min, max] 后乘以 factor
    let _ = (value, min, max, factor);
    0
}

fn is_prime(n: u32) -> bool {
    // TODO: 判断 n 是否为质数
    let _ = n;
    false
}

fn main() {
    println!("clamped={}, prime(17)={}", clamp_and_scale(150, 0, 100, 2), is_prime(17));
}
`,
      answerCode: `fn clamp_and_scale(value: i32, min: i32, max: i32, factor: i32) -> i32 {
    let clamped = if value < min {
        min
    } else if value > max {
        max
    } else {
        value
    };
    clamped * factor
}

fn is_prime(n: u32) -> bool {
    if n < 2 {
        return false;
    }
    let mut d = 2u32;
    while d <= n / d {
        if n.is_multiple_of(d) {
            return false;
        }
        d += 1;
    }
    true
}

fn main() {
    println!("clamped={}, prime(17)={}", clamp_and_scale(150, 0, 100, 2), is_prime(17));
}
`,
      testCases: [
        {
          id: "case_clamp",
          title: "区间裁剪与缩放",
          preview: "clamp_and_scale(150,0,100,2)==200, (-5,0,10,3)==0, (7,0,10,3)==21",
          code: "assert_eq!(clamp_and_scale(150, 0, 100, 2), 200);\nassert_eq!(clamp_and_scale(-5, 0, 10, 3), 0);\nassert_eq!(clamp_and_scale(7, 0, 10, 3), 21);"
        },
        {
          id: "case_prime_small",
          title: "小数素数边界",
          preview: "0,1,4,9 => false; 2,3,5,17 => true",
          code: "assert!(!is_prime(0));\nassert!(!is_prime(1));\nassert!(is_prime(2));\nassert!(is_prime(3));\nassert!(!is_prime(4));\nassert!(is_prime(17));\nassert!(!is_prime(9));"
        },
        {
          id: "case_prime_larger",
          title: "较大合数与素数",
          preview: "is_prime(97)==true, is_prime(99)==false, is_prime(7919)==true",
          code: "assert!(is_prime(97));\nassert!(!is_prime(99));\nassert!(is_prime(7919));"
        }
      ]
    },

    // =========================================================================
    // 阶段 2 · 所有权、借用与切片（6–10）
    // =========================================================================
    {
      id: 6,
      stage: 2,
      title: "所有权与移动语义（Move vs Copy）",
      difficulty: "核心",
      challengeType: "fix",
      expectedStarterError: "E0382",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "理解 Rust 所有权三条核心铁律与离开作用域自动 Drop 机制",
        "看懂 String 在栈上的 (ptr, len, cap) 结构，分清 Move 与 Copy 的本质",
        "亲手排查并修复第一个 Rustlings 经典错误 E0382"
      ],
      hint: "duplicate_with_tag 直接基于借用切片 s 分别构造 (s.to_string(), format!(\"[{tag}] {s}\"))；main 中 raw 已移入 take_and_shout，不要再打印已失效的 raw。",
      hints: [
        "先直接点击右上角「运行」，读一遍 rustc 输出的 E0382 报错和蓝色箭头提示——它精准标出了 move 发生在哪一行。",
        "duplicate_with_tag 的参数 s: &str 实现了 Copy（只是借用），不需要先转 String 再二次使用；直接返回 (s.to_string(), format!(\"[{tag}] {s}\")) 即可避免所有权冲突。",
        "在 main() 中，raw 传入 take_and_shout(raw) 后所有权已转移，去掉对 raw 的再次打印（或先借用/克隆再转移）。"
      ],
      solutionNotes: [
        "duplicate_with_tag 直接从不可变切片 s 构造两份独立 String，既消除了 E0382，也省去了一次无意义的中间变量 Move。",
        "take_and_shout 接收 String（按值获取所有权），明确表达「旧字符串交给我处理，我返回全新的结果字符串」的 API 契约。"
      ],
      think: {
        question: "为什么 let s2 = s1; 之后访问 s1 会报 E0382，而 let y = x;（i32）却不会？",
        answer: "String 在栈上只存 (ptr, len, cap) 三个字段，真实文本在堆上。如果赋值后 s1 和 s2 同时拥有同一块堆内存，离开作用域就会触发二次释放（double free）安全漏洞。Rust 用 Move 让 s1 立即失效；而 i32 完全位于栈上、没有堆资源，实现了 Copy Trait，按位复制成本极低，因此两者都继续有效。"
      },
      sources: [
        { title: "The Rust Book: 什么是所有权？", url: "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html" },
        { title: "Rust Error Index: E0382 详解", url: "https://doc.rust-lang.org/error_codes/E0382.html" }
      ],
      tutorial: `### 所有权三条铁律：无 GC 也无内存泄漏的秘诀

Java/Go/Python 用垃圾回收（GC）兜底内存，C/C++ 靠程序员手动 \`free/delete\`；Rust 选择第三条路——在**编译期**用三条铁律管死每一块资源：

1. Rust 中的每个值都有一个**所有者（owner）**。
2. 同一时刻，一个值只能有**唯一**的所有者。
3. 当所有者离开作用域，该值会被自动释放（编译器插入 \`Drop::drop\` 调用）。

### 内存视角：为什么 \`String\` 会 Move，\`i32\` 会 Copy？

\`String\` 在栈上只占 24 字节（\`ptr\` 指针 + \`len\` 长度 + \`cap\` 容量），真正的字节数组放在**堆（Heap）**上。执行 \`let s2 = s1;\` 时，Rust 只把栈上 24 字节浅拷贝给 \`s2\`，并立刻把 \`s1\` 标记为**已移动（Moved）**——既零开销，又杜绝二次释放。

\`\`\`rust
let s1 = String::from("rust");
let s2 = s1;           // Move：栈头移交给 s2，s1 失效（再用会报 E0382）
let s3 = s2.clone();   // 显式深拷贝堆数据，s2 与 s3 各自独立
let a = 42;
let b = a;             // i32 实现了 Copy，a 和 b 各自持有一份栈值
println!("{s2}, {s3}, {a}, {b}");
\`\`\`

| 类型类别 | 典型代表 | 赋值 / 传参行为 | 能否实现 \`Copy\` |
| --- | --- | --- | --- |
| 栈上定长纯值（\`Copy\`） | \`i32\`、\`f64\`、\`bool\`、\`char\`、\`&T\`、纯 Copy 元组 | 按位复制，原变量仍可用 | 可以 |
| 堆资源 / 句柄（实现 \`Drop\`） | \`String\`、\`Vec<T>\`、\`Box<T>\`、\`File\` | **转移所有权（Move）**，原变量失效 | 不可（\`Copy\` 与 \`Drop\` 互斥） |

> [!TIP] 遇到 \`E0382\` 时的三步决策树
> 1. 下游只是读取？优先改成**借用 \`&T\`**（下一章重点，零拷贝）。
> 2. 确实要交出所有权？就不要在移交后再访问原变量，或让函数把所有权返回回来。
> 3. 确实需要两份互不干扰的堆副本？再显式调用 \`.clone()\`，把拷贝成本写在明面上。

> [!WARN] 警惕用 \`.clone()\` 掩盖设计问题
> 刚开始写 Rust 时很容易一见 \`E0382\` 就到处补 \`.clone()\`。在本章的 \`duplicate_with_tag\` 中，参数 \`s\` 本身就是可自由复制的不可变切片 \`&str\`，直接基于 \`s\` 分别构造两个 \`String\` 更干净。

### 实战挑战

这是一道 **Rustlings 风格修错挑战（\`E0382\`）**：先点「运行」观察编译器的报错提示，再修复以下两个函数与 \`main()\` 中的所有权问题：
1. \`take_and_shout(s: String) -> String\`：接管 \`s\` 的所有权，去除首尾空白、转为全大写，并在末尾追加一个 \`!\` 后返回新所有权。
2. \`duplicate_with_tag(s: &str, tag: &str) -> (String, String)\`：返回两份独立的 \`String\`：第一份是原文，第二份格式为 \`"[{tag}] {s}"\`。`,
      starterCode: `// 修错挑战 (E0382)：点击「运行代码」看看编译器为何拒绝这段代码，再修复所有权问题！
fn take_and_shout(s: String) -> String {
    format!("{}!", s.trim().to_uppercase())
}

fn duplicate_with_tag(s: &str, tag: &str) -> (String, String) {
    let owned = s.to_string();
    let first = owned; // owned 所有权在这里被 Move 走了
    let tagged = format!("[{tag}] {owned}"); // ❌ E0382: borrow of moved value
    (first, tagged)
}

fn main() {
    let raw = String::from("  rust forge  ");
    let shouted = take_and_shout(raw);
    println!("raw={raw}, shouted={shouted}"); // ❌ raw 已移入函数
}
`,
      answerCode: `fn take_and_shout(s: String) -> String {
    format!("{}!", s.trim().to_uppercase())
}

fn duplicate_with_tag(s: &str, tag: &str) -> (String, String) {
    (s.to_string(), format!("[{tag}] {s}"))
}

fn main() {
    let raw = String::from("  rust forge  ");
    let shouted = take_and_shout(raw);
    println!("{shouted}");
    println!("{:?}", duplicate_with_tag("ready", "INFO"));
}
`,
      testCases: [
        {
          id: "case_shout",
          title: "接管并转大写喊出",
          preview: 'take_and_shout("  rust forge  ".into()) == "RUST FORGE!"',
          code: 'assert_eq!(take_and_shout(String::from("  rust forge  ")), "RUST FORGE!");'
        },
        {
          id: "case_shout_empty",
          title: "纯空白字符串",
          preview: 'take_and_shout("   ".into()) == "!"',
          code: 'assert_eq!(take_and_shout(String::from("   ")), "!");'
        },
        {
          id: "case_duplicate",
          title: "生成原文与带标签副本",
          preview: 'duplicate_with_tag("ready", "INFO") == ("ready", "[INFO] ready")',
          code: 'let (orig, tagged) = duplicate_with_tag("ready", "INFO");\nassert_eq!(orig, "ready");\nassert_eq!(tagged, "[INFO] ready");'
        }
      ]
    },
    {
      id: 7,
      stage: 2,
      title: "不可变借用与可变借用",
      difficulty: "核心",
      challengeType: "fix",
      expectedStarterError: "E0596",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "用 &T（共享只读借用）与 &mut T（独占可变借用）零拷贝操作数据",
        "建立 Rust 最核心的并发与内存安全心智：共享不可变 vs 可变不共享",
        "修复 E0596 报错，掌握解引用 *score 原地修改元素"
      ],
      hint: "将 normalize_scores 参数改为 scores: &mut [i32]，同时在 main 中把 let scores 改为 let mut scores。",
      hints: [
        "先点「运行」查看 E0596 报错：不可变绑定不能借出可变引用，不可变切片也不能调用 .iter_mut()。",
        "修改两处权限：函数签名 scores: &mut [i32]，以及 main() 中的 let mut scores = vec![...];。",
        "遍历可变切片时，score 的类型是 &mut i32，写入新值前需要用 *score 解引用：*score = (*score).clamp(0, 100);。"
      ],
      solutionNotes: [
        "参数写成 scores: &mut [i32]（可变切片）而非 &mut Vec<i32>，这样定长数组 &mut [i32; 4] 和 &mut Vec<i32> 都能直接传入，也避免 Clippy 报 ptr_arg 警告。",
        "count_words 接收 &str 只读借用，不拷贝也不消耗原字符串，调用方在之后仍可继续使用原数据。"
      ],
      think: {
        question: "为什么 Rust 不允许同时存在一个不可变引用 &T 和一个可变引用 &mut T？",
        answer: "这叫「Aliasing XOR Mutability（共享与可变互斥）」。一旦允许一边读一边改，C++ 中经典的迭代器失效（遍历 vector 时 push_back 触发扩容导致指针悬垂）或多线程数据竞争就会发生。Rust 把读写锁规则前移到了编译期，零运行时开销却彻底消除整类隐患。"
      },
      sources: [
        { title: "The Rust Book: 引用与借用", url: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html" },
        { title: "Rust Error Index: E0596 详解", url: "https://doc.rust-lang.org/error_codes/E0596.html" }
      ],
      tutorial: `### 借用（Borrowing）：只借不拿的读写锁

如果每次调用函数都转移所有权，代码会变得极其繁琐。Rust 提供**引用（Reference）**机制——相当于把数据「借」给函数用一会儿，函数返回后所有权依然留在调用方手里。

### 借用检查器的「读写锁」模型

| 引用类型 | 权限 | 同一时刻允许数量 | 类比 |
| --- | --- | --- | --- |
| \`&T\`（不可变借用） | 只读 | **任意多个**（可共享） | 多个读者同时读文档（读锁） |
| \`&mut T\`（可变借用） | 读写 | **至多一个**（必须独占，且不能与 \`&T\` 并存） | 唯一编辑者修改文档（写锁） |

\`\`\`rust
fn add_bonus(scores: &mut [i32], bonus: i32) {
    for score in scores.iter_mut() {
        *score += bonus; // score 是 &mut i32，用 *score 解引用写入原槽位
    }
}

let mut data = vec![80, 90];
add_bonus(&mut data, 5); // 原地变为 [85, 95]，data 依然归当前作用域所有
\`\`\`

> [!WARN] \`E0596\`：借出 \`&mut\` 需要「源头」与「签名」双向放行
> 想要修改一个值，必须同时满足两个条件：变量本身声明为 \`let mut x\`，且借用处与函数参数均声明为 \`&mut\`。缺任意一处，编译器都会以 \`E0596: cannot borrow as mutable\` 拦下。

> [!TIP] 遍历 \`Vec\` / 切片的三种借用姿势
> - \`for x in &vec\`（等价 \`vec.iter()\`）：不可变借用每个元素（\`x: &T\`）。
> - \`for x in &mut vec\`（等价 \`vec.iter_mut()\`）：可变借用每个元素（\`x: &mut T\`），原地修改写 \`*x = ...\`。
> - \`for x in vec\`（等价 \`vec.into_iter()\`）：消费整个 \`Vec\`，把每个元素的所有权移进循环体。

### 实战挑战

这是一道 **Rustlings 修错挑战（\`E0596\`）**——先点「运行」看懂编译器为何拒绝修改，再补全可变借用权限使两个函数通过全部测试：
1. \`count_words(text: &str) -> usize\`：按空白分隔统计单词个数（空字符串或全空白返回 \`0\`）。
2. \`normalize_scores(scores: &mut [i32])\`：原地将每个分数裁剪到 \`0..=100\`（小于 0 置为 0，大于 100 置为 100）。`,
      starterCode: `// 修错挑战 (E0596)：补全可变借用权限，并完成 normalize_scores 原地裁剪
fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn normalize_scores(scores: &[i32]) { // ❌ 不可变引用无法原地修改
    for score in scores.iter_mut() {
        *score = (*score).clamp(0, 100);
    }
}

fn main() {
    let scores = vec![-10, 65, 120, 88]; // ❌ 这里也缺少 mut
    normalize_scores(&mut scores);
    println!("words={}, scores={:?}", count_words("hello  rust\tworld"), scores);
}
`,
      answerCode: `fn count_words(text: &str) -> usize {
    text.split_whitespace().count()
}

fn normalize_scores(scores: &mut [i32]) {
    for score in scores.iter_mut() {
        *score = (*score).clamp(0, 100);
    }
}

fn main() {
    let mut scores = vec![-10, 65, 120, 88];
    normalize_scores(&mut scores);
    println!("words={}, scores={:?}", count_words("hello  rust\tworld"), scores);
}
`,
      testCases: [
        {
          id: "case_words",
          title: "多空白与换行分词计数",
          preview: 'count_words("hello  rust\\nworld") == 3, count_words("   ") == 0',
          code: 'assert_eq!(count_words("hello  rust\\nworld"), 3);\nassert_eq!(count_words("   \\t  "), 0);\nassert_eq!(count_words("single"), 1);'
        },
        {
          id: "case_normalize",
          title: "原地裁剪越界分数",
          preview: "[-10, 0, 65, 100, 120] => [0, 0, 65, 100, 100]",
          code: "let mut s = vec![-10, 0, 65, 100, 120];\nnormalize_scores(&mut s);\nassert_eq!(s, vec![0, 0, 65, 100, 100]);"
        },
        {
          id: "case_normalize_empty",
          title: "空列表不报错",
          preview: "normalize_scores(&mut vec![]) => []",
          code: "let mut s: Vec<i32> = vec![];\nnormalize_scores(&mut s);\nassert!(s.is_empty());"
        }
      ]
    },
    {
      id: 8,
      stage: 2,
      title: "字符串切片 &str 与数组切片 &[T]",
      difficulty: "核心",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "理解切片是不拥有数据的胖指针（指针 + 长度），全程零拷贝",
        "彻底分清 String、&str 与 &'static str 的区别及 Deref 自动转换",
        "掌握 UTF-8 字符安全切分，避免按字节盲目切片触发运行期 panic"
      ],
      hint: "first_word 可用 s.split_whitespace().next().unwrap_or(\"\")；slice_max 先用 iter.next()? 处理空切片，再遍历比较出最大值并包装为 Some(best)。",
      hints: [
        "first_word 直接使用 s.split_whitespace().next().unwrap_or(\"\")——它天然跳过前导空白，同时完美兼容中英文与多空白字符。",
        "slice_max 可以先 let mut iter = nums.iter(); let mut best = *iter.next()?;，空切片时 ? 会直接返回 None。",
        "用 for &n in iter 逐个比较更新 best，最后返回 Some(best)（或直接写 nums.iter().copied().max()）。"
      ],
      solutionNotes: [
        "split_whitespace() 返回的每一段都是指向原字符串的零拷贝 &str 切片，没有任何堆内存分配。",
        "slice_max 接收 &[i32] 切片而非 &Vec<i32>，让数组 &[3, 9, 4] 和 &vec![3, 9, 4] 都能无缝传入。"
      ],
      think: {
        question: "为什么 Rust 禁止直接用 s[0] 取 String 的第一个字符？",
        answer: "Rust 字符串内部严格保证是合法 UTF-8 变长编码：英文占 1 字节，中文通常占 3 字节，emoji 占 4 字节。如果允许 s[0]，返回单字节对中文毫无意义，而从头扫描第 k 个字符又不是 O(1) 操作。因此 Rust 要求显式选择 .bytes()、.chars() 或安全的分词/切片方法。"
      },
      sources: [
        { title: "The Rust Book: Slice 切片类型", url: "https://doc.rust-lang.org/book/ch04-03-slices.html" },
        { title: "Rust std: str 常用切片方法", url: "https://doc.rust-lang.org/std/primitive.str.html" }
      ],
      tutorial: `### 切片（Slice）：零拷贝的数据窗口

切片本身不拥有底层数据，在栈上只是一枚 **16 字节胖指针 \`(ptr, len)\`**，用来框出连续内存中的一段只读视图：

\`\`\`rust
let nums = vec![10, 20, 30, 40];
let mid: &[i32] = &nums[1..3]; // 指向 [20, 30]，零拷贝

let text = String::from("hello rust");
let word: &str = &text[0..5];  // 指向 "hello"
\`\`\`

### 彻底分清 \`String\`、\`&str\` 与 \`&'static str\`

| 类型 | 所有权 | 内存位置 | 常见用途 |
| --- | --- | --- | --- |
| \`String\` | 拥有堆内存 | 栈上 \`(ptr, len, cap)\` + 堆缓冲 | 需要拼接、修改、跨作用域拥有文本 |
| \`&str\` | 只读借用视图 | 栈上胖指针 \`(ptr, len)\` | **函数只读参数首选**（通过 Deref 同时兼容 \`&String\` 和字面量） |
| \`&'static str\` | 借用静态只读区 | 编进二进制 \`.rodata\` 段 | 字符串字面量（如 \`"hello"\`），存活整个程序运行期 |

> [!WARN] 警惕 UTF-8 字节边界 panic
> \`"你好"\` 在 UTF-8 中占 6 个字节（每个汉字 3 字节）。如果贸然写 \`&"你好"[0..1]\`，会在运行期直接 panic（\`byte index 1 is not a char boundary\`）！处理任意中英文文本时，优先使用 \`.split_whitespace()\`、\`.chars()\` 或 \`.split_once()\` 等内置 UTF-8 安全方法。

> [!TIP] 黄金参数法则
> 写只读函数参数时，**永远优先接受 \`&str\` 和 \`&[T]\`**，而不是 \`&String\` 和 \`&Vec<T>\`。调用方传 \`&my_string\`、\`"literal"\`、\`&my_vec\` 或 \`&[1, 2, 3]\` 全部零成本自动适配。

### 实战挑战

实现以下两个零拷贝切片函数：
1. \`first_word(s: &str) -> &str\`：跳过开头空白后返回第一个非空单词切片；若输入为空或全空白，返回 \`""\`。
2. \`slice_max(nums: &[i32]) -> Option<i32>\`：返回切片中的最大值；切片为空时返回 \`None\`。`,
      starterCode: `fn first_word(s: &str) -> &str {
    // TODO: 返回跳过前导空白后的第一个单词切片
    let _ = s;
    ""
}

fn slice_max(nums: &[i32]) -> Option<i32> {
    // TODO: 切片为空返回 None，否则返回 Some(最大值)
    let _ = nums;
    None
}

fn main() {
    println!("word='{}', max={:?}", first_word("  rust forge"), slice_max(&[3, 9, 4]));
}
`,
      answerCode: `fn first_word(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

fn slice_max(nums: &[i32]) -> Option<i32> {
    let mut iter = nums.iter();
    let mut best = *iter.next()?;
    for &n in iter {
        if n > best {
            best = n;
        }
    }
    Some(best)
}

fn main() {
    println!("word='{}', max={:?}", first_word("  rust forge"), slice_max(&[3, 9, 4]));
}
`,
      testCases: [
        {
          id: "case_first_word",
          title: "中英文与前导空白切片",
          preview: 'first_word("  rust forge")=="rust", first_word("你好 世界")=="你好"',
          code: 'assert_eq!(first_word("  rust forge"), "rust");\nassert_eq!(first_word("你好 世界"), "你好");\nassert_eq!(first_word("   "), "");'
        },
        {
          id: "case_slice_max_values",
          title: "数组与 Vec 切片通用求最大",
          preview: "slice_max(&[3,9,4])==Some(9), slice_max(&[-5,-1,-8])==Some(-1)",
          code: "let v = vec![3, 9, 4];\nassert_eq!(slice_max(&v), Some(9));\nassert_eq!(slice_max(&[-5, -1, -8]), Some(-1));"
        },
        {
          id: "case_slice_max_empty",
          title: "空切片返回 None",
          preview: "slice_max(&[]) == None",
          code: "assert_eq!(slice_max(&[]), None);"
        }
      ]
    },
    {
      id: 9,
      stage: 2,
      title: "借用检查器实战排错（NLL 与拆分借用）",
      difficulty: "核心",
      challengeType: "fix",
      expectedStarterError: "E0502",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "理解非词法生命周期（NLL）：引用在最后一次使用处自动释放，而非等到右花括号",
        "掌握化解 E0502 与 E0499 借用冲突的三大工程招式",
        "用标准库 slice::swap 安全交换可变切片中的两个元素"
      ],
      hint: "append_summary 先把 summary 字符串算出来（此时对 items 的不可变借用立刻结束），再调用 items.push(summary)；swap_ends 先判 nums.len() >= 2 再用 nums.swap(0, last)。",
      hints: [
        "先点「运行」看懂 E0502 的报错图：items.first() 借出了不可变引用 first，而下面的 println!(\"首项: {first}\") 把读借用拖延到了 items.push(...) 之后！",
        "先用 match items.first() 计算出独立的 String 变量 summary（此时 first 的最后一次使用结束，NLL 自动收回读锁），再安全执行 items.push(summary)。",
        "swap_ends 中注意不要写 std::mem::swap(&mut nums[0], &mut nums[last])（会触发 E0499），改用标准库 nums.swap(0, last)。"
      ],
      solutionNotes: [
        "通过把 format! 结果绑定到拥有所有权的局部变量 summary，读借用 first 在 match 表达式末尾就结束了，随后的 items.push(summary) 零冲突通过 NLL 检查。",
        "标准库 nums.swap(0, last) 在内部安全处理了切片内不同索引的互换，避免对同一切片发起两次可变借用（E0499）。"
      ],
      think: {
        question: "为什么不能直接写 std::mem::swap(&mut nums[0], &mut nums[last])？",
        answer: "两次下标索引都会对整个切片 nums 发起可变借用，借用检查器在编译期只看类型、无法证明 0 != last，因此报 E0499（同一值同时被多次可变借用）。标准库的 nums.swap(0, last) 或 split_at_mut 内部安全封装了互不重叠的两个可变引用。"
      },
      sources: [
        { title: "Rust Reference: slice::swap 文档", url: "https://doc.rust-lang.org/std/primitive.slice.html#method.swap" },
        { title: "Rust Error Index: E0502 详解", url: "https://doc.rust-lang.org/error_codes/E0502.html" }
      ],
      tutorial: `### 看懂借用生命周期的真实终点（NLL）

现代 Rust 采用**非词法生命周期（Non-Lexical Lifetimes, NLL）**：一个引用的存活期在它**最后一次被读取**的那一行就立刻结束，无需等到右花括号 \`}\`。

\`\`\`rust
let mut tags = vec![String::from("rust")];
let first = &tags[0];
println!("读完即放手: {first}"); // ← first 最后一次使用，读锁在此释放！
tags.push(String::from("nll"));   // ✅ 现在可以安全发起 &mut 借用
\`\`\`

### 为什么下面这段代码会报 \`E0502\`？

\`\`\`rust
let first = &items[0];            // 1. 开启不可变借用
items.push(format!("copy:{first}")); // ❌ 2. push 可能触发 Vec 扩容搬家，使 first 悬垂！
println!("{first}");              // 3. first 还要用到这里，导致读写区间重叠
\`\`\`

### 化解借用冲突的三大工程招式

| 报错码 | 冲突本质 | 推荐化解招式 |
| --- | --- | --- |
| \`E0502\` | 读借用未结束时发起写借用 | **先算出独立值**（如 \`format!\` / \`len()\`），让读借用提前结束再修改容器 |
| \`E0499\` | 对同一容器同时借出两个 \`&mut\` | 改用标准库 \`slice.swap(i, j)\` 或 \`split_at_mut(mid)\` 拆分互不重叠区间 |
| 结构体字段冲突 | 同时读写不同字段 | 直接按字段拆借 \`&s.a\` 与 \`&mut s.b\`（编译器能精细追踪到单个字段） |

> [!WARN] 为什么 \`Vec::push\` 特别危险？
> 当 \`Vec\` 容量不足时，\`push\` 会在堆上申请一块两倍大的新内存、把旧元素搬过去并释放旧内存——如果此时外面还握着指向旧元素 \`&items[0]\` 的引用，它就会瞬间变成悬垂指针。\`E0502\` 正是在帮你挡住这颗定时炸弹。

> [!TIP] 交换切片元素的惯用写法
> 遇到「交换切片两处元素」时，先判断长度 \`nums.len() >= 2\`，再用 \`let last = nums.len() - 1; nums.swap(0, last);\`，简洁且零 \`unsafe\`。

### 实战挑战

这是一道 **Rustlings 修错挑战（\`E0502\`）**：先点「运行」观察读/写区间重叠的报错，再修复 \`append_summary\` 并补全 \`swap_ends\`：
1. \`append_summary(items: &mut Vec<String>) -> usize\`：若 \`items\` 非空，在末尾追加一条 \`"count=数量,first=首项"\`；若为空，追加 \`"count=0,first=none"\`。最后返回追加后的总长度。
2. \`swap_ends(nums: &mut [i32])\`：当切片长度 \`>= 2\` 时，原地交换首元素与尾元素；长度不足 2 时什么都不做。`,
      starterCode: `// 修错挑战 (E0502)：先运行看看借用检查器的报错，再借助 NLL 结束只读借用并补全 swap_ends
fn append_summary(items: &mut Vec<String>) -> usize {
    if let Some(first) = items.first() {
        // ❌ first 正在不可变借用 items，同时 items.push(...) 试图可变借用 items
        items.push(format!("count={},first={first}", items.len()));
        println!("首项: {first}");
    } else {
        items.push(String::from("count=0,first=none"));
    }
    items.len()
}

fn swap_ends(nums: &mut [i32]) {
    // TODO: 长度 >= 2 时用 nums.swap(...) 安全交换首尾元素
    let _ = nums;
}

fn main() {
    let mut items = vec![String::from("alpha"), String::from("beta")];
    let len = append_summary(&mut items);
    println!("len={len}, items={items:?}");
    let mut nums = [10, 20, 30, 40];
    swap_ends(&mut nums);
    println!("nums={nums:?}");
}
`,
      answerCode: `fn append_summary(items: &mut Vec<String>) -> usize {
    let summary = match items.first() {
        Some(first) => format!("count={},first={first}", items.len()),
        None => String::from("count=0,first=none"),
    };
    items.push(summary);
    items.len()
}

fn swap_ends(nums: &mut [i32]) {
    if nums.len() >= 2 {
        let last = nums.len() - 1;
        nums.swap(0, last);
    }
}

fn main() {
    let mut items = vec![String::from("alpha"), String::from("beta")];
    let len = append_summary(&mut items);
    println!("len={len}, items={items:?}");
    let mut nums = [10, 20, 30, 40];
    swap_ends(&mut nums);
    println!("nums={nums:?}");
}
`,
      testCases: [
        {
          id: "case_summary_nonempty",
          title: "非空列表追加摘要",
          preview: '["alpha","beta"] => len 3, last == "count=2,first=alpha"',
          code: 'let mut items = vec![String::from("alpha"), String::from("beta")];\nassert_eq!(append_summary(&mut items), 3);\nassert_eq!(items.last().unwrap(), "count=2,first=alpha");'
        },
        {
          id: "case_summary_empty",
          title: "空列表追加默认摘要",
          preview: '[] => len 1, last == "count=0,first=none"',
          code: 'let mut items: Vec<String> = vec![];\nassert_eq!(append_summary(&mut items), 1);\nassert_eq!(items[0], "count=0,first=none");'
        },
        {
          id: "case_swap_ends",
          title: "首尾交换与短切片安全边界",
          preview: "[10,20,30,40] => [40,20,30,10]; [7] & [] 保持不变",
          code: "let mut a = [10, 20, 30, 40];\nswap_ends(&mut a);\nassert_eq!(a, [40, 20, 30, 10]);\nlet mut b = [7];\nswap_ends(&mut b);\nassert_eq!(b, [7]);\nlet mut c: [i32; 0] = [];\nswap_ends(&mut c);\nassert_eq!(c, []);"
        }
      ]
    },
    {
      id: 10,
      stage: 2,
      title: "阶段实战 · 文本清洗与规范化分词",
      difficulty: "实战",
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "综合运用 &str 零拷贝切片、字符谓词过滤与 String 所有权构建",
        "实践「借用过滤 → 末步分配」的高性能 Rust 文本管线模式",
        "正确处理两端标点剥离、内部连字符保留、大小写规整与纯符号兜底"
      ],
      hint: "遍历 raw.split_whitespace()，对每段用 trim_matches(|c: char| !c.is_alphanumeric()) 去掉首尾标点，非空时转小写 push 进结果 Vec。",
      hints: [
        "先用 raw.split_whitespace() 把输入按任意空白（空格、Tab、换行）切成零拷贝 &str 片段。",
        "对每个片段调用 part.trim_matches(|c: char| !c.is_alphanumeric())：它只剥离首尾的非字母数字字符，保留单词内部的连字符（如 zero-cost）。",
        "判断 !cleaned.is_empty() 后再调用 cleaned.to_lowercase() 生成最终的 String 存入结果 Vec。"
      ],
      solutionNotes: [
        "split_whitespace() 与 trim_matches() 全程都在原始 &str 上移动起止偏移量，零堆分配；只有确认词元非空后才在最后一步分配小写 String。",
        "char::is_alphanumeric() 遵循完整的 Unicode 分类标准，不仅识别 ASCII 字母数字，也天然支持中文等非拉丁字符。"
      ],
      think: {
        question: "如果文本包含内部连字符（如 zero-cost 或 rust-lang），trim_matches 与过滤掉全部非字母字符相比有什么优势？",
        answer: "trim_matches 只剥离单词两端的标点，不会把 zero-cost 错切成 zerocost，同时它直接在原 &str 上返回子切片、零内存分配；而按字符过滤重拼无论结果是否为空都要先分配一份新 String。"
      },
      sources: [
        { title: "Rust std: str::trim_matches", url: "https://doc.rust-lang.org/std/primitive.str.html#method.trim_matches" },
        { title: "Rust std: char::is_alphanumeric", url: "https://doc.rust-lang.org/std/primitive.char.html#method.is_alphanumeric" }
      ],
      tutorial: `### 阶段 2 综合实战：高性能「借用过滤 → 末步分配」管线

在搜索引擎分词、日志清洗、CLI 参数解析中，处理原始文本最忌讳每一步都 \`to_string()\` 产生大量短命堆对象。地道 Rust 的写法是**先在 \`&str\` 切片层完成切分与裁剪，直到确定要保留结果时才分配 \`String\`**：

\`\`\`rust
// 清洗路径示意图：
// "  (Rust-2024!) " ──split_whitespace──> "(Rust-2024!)"  (&str, 0 分配)
//                    ──trim_matches────> "Rust-2024"     (&str, 0 分配)
//                    ──!is_empty()─────> 通过
//                    ──to_lowercase()──> "rust-2024"     (String, 仅此 1 次分配)
let token = "(Rust-2024!)".trim_matches(|c: char| !c.is_alphanumeric());
assert_eq!(token, "Rust-2024");
\`\`\`

### 常用字符串清洗方法对比

| 方法 | 作用 | 返回类型 | 是否分配堆内存 |
| --- | --- | --- | --- |
| \`split_whitespace()\` | 按任意 Unicode 空白拆分 | \`&str\` 迭代器 | 否（零拷贝） |
| \`trim_matches(pred)\` | 仅剥离**首尾**满足条件的字符 | \`&str\` | 否（零拷贝） |
| \`to_lowercase()\` | 按 Unicode 规则转小写 | \`String\` | 是（返回新所有权） |

> [!WARN] 不要漏掉纯标点片段（如 \`"---"\` 或 \`"!!!"\`）
> 纯符号经过 \`trim_matches\` 后会变成空切片 \`""\`。务必检查 \`!cleaned.is_empty()\` 再推入结果，否则输出里会混入空字符串。

> [!TIP] 阶段 2 体检清单
> 走到第 10 章，你已经跨过了 Rust 最陡峭的第一道山坡：能清晰分辨 Move / Copy、熟练使用 \`&T\` / \`&mut T\`、偏好 \`&str\` / \`&[T]\` 参数，并能借助 NLL 化解借用冲突。

### 实战挑战

实现 \`clean_tokens(raw: &str) -> Vec<String>\`：
1. 按空白字符拆分 \`raw\`；
2. 剥离每段首尾所有非字母数字字符（\`!c.is_alphanumeric()\`）；
3. 丢弃剥离后变为空字符串的片段；
4. 全部转为小写，按原始出现顺序返回 \`Vec<String>\`。

\`\`\`text
clean_tokens("Hello, Rust! (2024) ---")  =>  ["hello", "rust", "2024"]
\`\`\``,
      starterCode: `fn clean_tokens(raw: &str) -> Vec<String> {
    // TODO: 分词 -> 剥离首尾非字母数字字符 -> 过滤空串 -> 转小写
    let _ = raw;
    Vec::new()
}

fn main() {
    println!("{:?}", clean_tokens("Hello, Rust! (2024) ---"));
}
`,
      answerCode: `fn clean_tokens(raw: &str) -> Vec<String> {
    let mut result = Vec::new();
    for part in raw.split_whitespace() {
        let cleaned = part.trim_matches(|c: char| !c.is_alphanumeric());
        if !cleaned.is_empty() {
            result.push(cleaned.to_lowercase());
        }
    }
    result
}

fn main() {
    println!("{:?}", clean_tokens("Hello, Rust! (2024) ---"));
}
`,
      testCases: [
        {
          id: "case_mixed_punct",
          title: "混合大小写与标点清洗",
          preview: 'clean_tokens("Hello, Rust! (2024) ---") == ["hello", "rust", "2024"]',
          code: 'assert_eq!(clean_tokens("Hello, Rust! (2024) ---"), vec!["hello", "rust", "2024"]);'
        },
        {
          id: "case_internal_hyphen",
          title: "保留内部连字符与多行空白",
          preview: 'clean_tokens("  zero-cost\\n  API!! ") == ["zero-cost", "api"]',
          code: 'assert_eq!(clean_tokens("  zero-cost\\n  API!! "), vec!["zero-cost", "api"]);'
        },
        {
          id: "case_only_symbols",
          title: "纯符号与空串返回空 Vec",
          preview: 'clean_tokens("... !!! ---") == []',
          code: 'assert!(clean_tokens("... !!! ---").is_empty());\nassert!(clean_tokens("").is_empty());'
        }
      ]
    },

    // =========================================================================
    // 阶段 3 · 结构体、枚举与错误处理（11–15）
    // =========================================================================
    {
      id: 11,
      stage: 3,
      title: "结构体与 impl 方法块",
      difficulty: "核心",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "用 struct 封装业务数据，并用私有字段 + 构造函数守住状态不变量",
        "精准区分关联函数（Self::new）以及 &self / &mut self / self 三种方法接收者",
        "熟悉常用 #[derive(...)] 派生宏与字段同名简写语法"
      ],
      hint: "new 中用 initial.max(0) 兜底负数；owner 返回 &self.owner；deposit / withdraw 用守卫条件拦截非法金额并返回 bool。",
      hints: [
        "BankAccount::new 中用 owner: owner.to_string() 和 balance: initial.max(0) 构造 Self，确保账户一出生就不可能为负余额。",
        "owner(&self) -> &str 直接写 &self.owner：&String 会自动通过 Deref 转为 &str，且返回切片借用 self 生命周期。",
        "deposit 先拦 amount <= 0；withdraw 先拦 amount <= 0 || amount > self.balance，两者拒绝时均保持余额不变并返回 false。"
      ],
      solutionNotes: [
        "通过把 balance 字段封装在结构体内部、并在 new / deposit / withdraw 入口统一校验，外界永远无法构造出负数透支账户。",
        "initial.max(0) 比手写 if initial < 0 { 0 } else { initial } 更简洁，表达「下限截断为 0」的语义一目了然。"
      ],
      think: {
        question: "Rust 为什么把字段定义（struct）和行为实现（impl）分开写，而不是像 Java/C++ 那样全塞进 class {}？",
        answer: "分离数据布局与行为实现，让你可以按职责拆成多个 impl 块、按条件（如仅当 T: PartialOrd 时）追加方法，或者在外部为同一类型实现不同 Trait，彻底绕开了传统面向对象深层继承树的耦合问题。"
      },
      sources: [
        { title: "The Rust Book: 结构体与方法语法", url: "https://doc.rust-lang.org/book/ch05-03-method-syntax.html" },
        { title: "Rust Reference: 常用 Derive 宏", url: "https://doc.rust-lang.org/reference/attributes/derive.html" }
      ],
      tutorial: `### 定义数据与绑定方法：\`struct\` + \`impl\`

Rust 没有 \`class\` 与继承，而是用 \`struct\` 描述内存布局、\`impl\` 块挂载关联函数与方法：

\`\`\`rust
#[derive(Debug, Clone, PartialEq)]
struct Counter {
    value: i32,
}

impl Counter {
    // 关联函数（无 self），惯例命名为 new，用 Counter::new(0) 调用
    fn new(value: i32) -> Self {
        Self { value } // 字段名与局部变量同名时可直接简写！
    }
    fn get(&self) -> i32 { self.value }
    fn inc(&mut self) { self.value += 1; }
    fn into_inner(self) -> i32 { self.value } // 消费原结构体
}
\`\`\`

### 三种方法接收者与 \`Self\` 的含义

| 接收者 | 完整等价形式 | 权限 | 典型用途 |
| --- | --- | --- | --- |
| \`&self\` | \`self: &Self\` | 只读借用 | 查询字段、派生计算（\`owner()\`、\`balance()\`） |
| \`&mut self\` | \`self: &mut Self\` | 独占可变借用 | 变更内部状态（\`deposit()\`、\`withdraw()\`） |
| \`self\` | \`self: Self\` | 夺走所有权 | 状态机单向流转、销毁并提取内部值 |

- 大写 \`Self\` 在 \`impl BankAccount\` 中就是 \`BankAccount\` 的别名；以后改结构体名时不用到处替换。
- 常用 \`#[derive(...)]\`：\`Debug\` 支持 \`{:?}\` 打印，\`PartialEq\` 支持 \`==\` 与 \`assert_eq!\`，\`Clone\` 支持 \`.clone()\`。

> [!TIP] 用私有字段守住「不变量」
> 默认情况下结构体字段对模块外私有，只能通过 \`new\` / \`deposit\` / \`withdraw\` 等公开方法读写——这样就能把「余额永不为负」这类业务规则焊死在类型边界内。

> [!WARN] \`owner(&self) -> &str\` 别返回 \`String\`
> 读取结构体内部字符串字段时，返回 \`&self.owner\`（\`&str\`）零拷贝；只有调用方真正需要独立所有权时才让对方自己 \`.to_string()\`。

### 实战挑战

完善结构体 \`BankAccount\` 及其方法：
- \`BankAccount::new(owner: &str, initial: i64) -> Self\`：创建账户，若 \`initial < 0\` 则按 \`0\` 处理。
- \`owner(&self) -> &str\`：返回户主名称切片。
- \`balance(&self) -> i64\`：返回当前余额。
- \`deposit(&mut self, amount: i64) -> bool\`：仅当 \`amount > 0\` 时入账并返回 \`true\`，否则不变并返回 \`false\`。
- \`withdraw(&mut self, amount: i64) -> bool\`：仅当 \`amount > 0 && amount <= self.balance\` 时扣款并返回 \`true\`，否则不变并返回 \`false\`。`,
      starterCode: `#[derive(Debug, PartialEq)]
struct BankAccount {
    owner: String,
    balance: i64,
}

impl BankAccount {
    fn new(owner: &str, initial: i64) -> Self {
        // TODO: 若 initial < 0 则设为 0
        let _ = (owner, initial);
        Self { owner: String::new(), balance: 0 }
    }

    fn owner(&self) -> &str {
        // TODO: 返回户主切片
        ""
    }

    fn balance(&self) -> i64 {
        // TODO: 返回当前余额
        0
    }

    fn deposit(&mut self, amount: i64) -> bool {
        // TODO: 仅当 amount > 0 时增加余额并返回 true
        let _ = amount;
        false
    }

    fn withdraw(&mut self, amount: i64) -> bool {
        // TODO: 仅当 amount > 0 且余额充足时扣款并返回 true
        let _ = amount;
        false
    }
}

fn main() {
    let mut acc = BankAccount::new("Ada", 100);
    acc.deposit(50);
    acc.withdraw(30);
    println!("{}: {}", acc.owner(), acc.balance());
}
`,
      answerCode: `#[derive(Debug, PartialEq)]
struct BankAccount {
    owner: String,
    balance: i64,
}

impl BankAccount {
    fn new(owner: &str, initial: i64) -> Self {
        Self {
            owner: owner.to_string(),
            balance: initial.max(0),
        }
    }

    fn owner(&self) -> &str {
        &self.owner
    }

    fn balance(&self) -> i64 {
        self.balance
    }

    fn deposit(&mut self, amount: i64) -> bool {
        if amount <= 0 {
            return false;
        }
        self.balance += amount;
        true
    }

    fn withdraw(&mut self, amount: i64) -> bool {
        if amount <= 0 || amount > self.balance {
            return false;
        }
        self.balance -= amount;
        true
    }
}

fn main() {
    let mut acc = BankAccount::new("Ada", 100);
    acc.deposit(50);
    acc.withdraw(30);
    println!("{}: {}", acc.owner(), acc.balance());
}
`,
      testCases: [
        {
          id: "case_normal_flow",
          title: "正常开户、存款与取款",
          preview: "new(100) -> deposit(50) -> withdraw(30) => 120",
          code: 'let mut acc = BankAccount::new("Ada", 100);\nassert_eq!(acc.owner(), "Ada");\nassert!(acc.deposit(50));\nassert!(acc.withdraw(30));\nassert_eq!(acc.balance(), 120);'
        },
        {
          id: "case_overdraft_guard",
          title: "透支与非正数金额拒绝",
          preview: "deposit(0/负) 与 withdraw(超额/负) 均返回 false 且余额不变",
          code: 'let mut acc = BankAccount::new("Lin", 40);\nassert!(!acc.deposit(0));\nassert!(!acc.deposit(-10));\nassert!(!acc.withdraw(41));\nassert!(!acc.withdraw(-5));\nassert_eq!(acc.balance(), 40);'
        },
        {
          id: "case_negative_initial",
          title: "负数初始余额归零",
          preview: 'BankAccount::new("Bob", -50).balance() == 0',
          code: 'let acc = BankAccount::new("Bob", -50);\nassert_eq!(acc.balance(), 0);'
        }
      ]
    },
    {
      id: 12,
      stage: 3,
      title: "枚举与穷尽 match 模式匹配",
      difficulty: "核心",
      challengeType: "fix",
      expectedStarterError: "E0004",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "用带数据的 enum（代数数据类型 ADT）把状态与专属载荷精准绑定",
        "体会 match 编译期穷尽检查（E0004）带来的重构安全感",
        "掌握模式解构、match 守卫、if let 与 matches! 宏的选型"
      ],
      hint: "在 match cmd 中补齐 Command::Reset => { x = 0; y = 0; } 分支，让编译器穷尽检查通过。",
      hints: [
        "先点「运行」看 E0004 报错：编译器直接点名 pattern &Command::Reset not covered。",
        "在 match cmd 花括号内补上 Command::Reset => { x = 0; y = 0; }。",
        "注意这里遍历的是切片引用 cmds: &[Command]，Rust 的 Match Ergonomics 会自动把 Move(dx, dy) 里的 dx/dy 推导为 &i32，直接 x += dx 即可。"
      ],
      solutionNotes: [
        "显式列出 Move、Scale、Reset 三个变体而不写通配符 _，将来新增 Command::Rotate 时编译器会在所有未更新的 match 处立刻告警。",
        "用 let (mut x, mut y) = start; 在函数开头一次性解构起点元组，逻辑清晰紧凑。"
      ],
      think: {
        question: "如果以后给 Command 枚举新增一个变体 Rotate(i32)，match 表达式会发生什么？",
        answer: "只要没有滥用通配符 _ => {}，编译器会立刻报 E0004 non-exhaustive patterns，列出项目中每一处漏掉 Rotate 的 match 分支。你可以把枚举当成自带「全项目重构清单」的状态机。"
      },
      sources: [
        { title: "The Rust Book: 枚举与模式匹配", url: "https://doc.rust-lang.org/book/ch06-02-match.html" },
        { title: "Rust Error Index: E0004 详解", url: "https://doc.rust-lang.org/error_codes/E0004.html" }
      ],
      tutorial: `### 带载荷的 \`enum\`（代数数据类型 ADT）

在 C/Java 中枚举通常只是一组整数常量；而在 Rust 里，**每个枚举变体都可以携带各自专属的数据**（无载荷、元组、或命名结构体字段），内存占用仅等于「标签 + 最大变体」的大小：

\`\`\`rust
enum Command {
    Move(i32, i32),       // 元组载荷
    Scale(i32),           // 单值载荷
    Reset,                // 无载荷
}

let desc = match cmd {
    Command::Move(0, 0) => String::from("原地不动"),
    Command::Move(dx, dy) if dx.abs() > 100 => format!("长距离平移 ({dx}, {dy})"),
    Command::Move(dx, dy) => format!("平移 ({dx}, {dy})"),
    Command::Scale(k) => format!("缩放 x{k}"),
    Command::Reset => String::from("归零"),
};
\`\`\`

### 模式匹配工具箱怎么选？

| 写法 | 适用场景 | 示例 |
| --- | --- | --- |
| \`match x { ... }\` | 处理全部状态，享受**编译期穷尽检查** | 状态机流转、命令分发 |
| \`if let Pat = x { ... }\` | 只关心其中 1 种变体，其余忽略 | \`if let Command::Scale(k) = cmd { ... }\` |
| \`matches!(x, Pat)\` | 快速判断某值是否匹配模式并返回 \`bool\` | \`matches!(cmd, Command::Reset)\` |

> [!WARN] 别随手用 \`_ => {}\` 关掉编译器的保护伞
> 一旦写了通配符 \`_\`，以后给枚举增加新变体时编译器就不再提醒你漏处理。除非业务上明确「其余所有情况都无视」，否则尽量显式列全每个变体。

> [!TIP] 让非法状态无法被表达（Make Illegal States Unrepresentable）
> 与其在一个大结构体里塞一堆 \`is_reset: bool\`、\`dx: Option<i32>\`、\`factor: Option<i32>\`，不如直接建一个 \`enum\`——每种状态只带它该有的数据，字段组合矛盾从此不可能存在。

### 实战挑战

这是一道 **Rustlings 修错挑战（\`E0004\`）**：先点「运行」体验 Rust 的穷尽性检查，再补全 \`run_commands(start: (i32, i32), cmds: &[Command]) -> (i32, i32)\`：
- 从坐标 \`start = (x, y)\` 出发，依次执行切片 \`cmds\` 中的每条指令：
  - \`Command::Move(dx, dy)\`：坐标变为 \`(x + dx, y + dy)\`
  - \`Command::Scale(factor)\`：坐标变为 \`(x * factor, y * factor)\`
  - \`Command::Reset\`：坐标重置为 \`(0, 0)\`
- 返回最终坐标。`,
      starterCode: `// 修错挑战 (E0004)：体验 Rust 编译期穷尽检查，补齐遗漏的枚举分支！
#[derive(Debug, PartialEq)]
enum Command {
    Move(i32, i32),
    Scale(i32),
    Reset,
}

fn run_commands(start: (i32, i32), cmds: &[Command]) -> (i32, i32) {
    let (mut x, mut y) = start;
    for cmd in cmds {
        match cmd {
            Command::Move(dx, dy) => {
                x += dx;
                y += dy;
            }
            Command::Scale(factor) => {
                x *= factor;
                y *= factor;
            }
            // ❌ 漏掉了 Command::Reset 分支，运行看看 E0004！
        }
    }
    (x, y)
}

fn main() {
    let cmds = [Command::Move(3, -1), Command::Scale(2), Command::Reset, Command::Move(1, 1)];
    println!("{:?}", run_commands((1, 2), &cmds));
}
`,
      answerCode: `#[derive(Debug, PartialEq)]
enum Command {
    Move(i32, i32),
    Scale(i32),
    Reset,
}

fn run_commands(start: (i32, i32), cmds: &[Command]) -> (i32, i32) {
    let (mut x, mut y) = start;
    for cmd in cmds {
        match cmd {
            Command::Move(dx, dy) => {
                x += dx;
                y += dy;
            }
            Command::Scale(factor) => {
                x *= factor;
                y *= factor;
            }
            Command::Reset => {
                x = 0;
                y = 0;
            }
        }
    }
    (x, y)
}

fn main() {
    let cmds = [Command::Move(3, -1), Command::Scale(2), Command::Reset, Command::Move(1, 1)];
    println!("{:?}", run_commands((1, 2), &cmds));
}
`,
      testCases: [
        {
          id: "case_move_scale",
          title: "平移与缩放组合",
          preview: "(1,2) -> Move(3,-1) -> Scale(2) == (8, 2)",
          code: "let cmds = [Command::Move(3, -1), Command::Scale(2)];\nassert_eq!(run_commands((1, 2), &cmds), (8, 2));"
        },
        {
          id: "case_reset_then_move",
          title: "中途 Reset 归零后继续移动",
          preview: "(9,9) -> Reset -> Move(-2, 5) == (-2, 5)",
          code: "let cmds = [Command::Scale(3), Command::Reset, Command::Move(-2, 5)];\nassert_eq!(run_commands((9, 9), &cmds), (-2, 5));"
        },
        {
          id: "case_empty_cmds",
          title: "空指令序列保持起点",
          preview: "run_commands((4, -7), &[]) == (4, -7)",
          code: "assert_eq!(run_commands((4, -7), &[]), (4, -7));"
        }
      ]
    },
    {
      id: 13,
      stage: 3,
      title: "Option<T>：彻底告别空指针",
      difficulty: "核心",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "理解 Rust 没有 null，一切可能缺失的值都由 Option<T> 在类型层显式表达",
        "熟练组合 map、and_then、filter、unwrap_or_else 与 ? 处理可选链",
        "养成避免盲目 .unwrap() 的习惯，安全拦截空域名等边界情形"
      ],
      hint: "safe_divide 当 b == 0.0 返回 None；find_user_domain 用 users.iter().find(...) 找到用户后，用 ? 连续解包 Option<&str> 与 split_once('@')，最后排除空域名。",
      hints: [
        "safe_divide 直接用 if b == 0.0 { None } else { Some(a / b) }。",
        "find_user_domain 返回 Option<&'a str>，因此函数内部可以直接用 ? 运算符短路传播 None：let (_, email) = users.iter().find(|(u, _)| *u == name)?;。",
        "再对 (*email)?.split_once('@')? 拆出 (_, domain)，别忘了拦截 domain.is_empty()（例如 \"a@\" 应返回 None）。"
      ],
      solutionNotes: [
        "在返回 Option 的函数中使用 ?，遇到任意一步为 None（用户不存在、邮箱为 None、缺少 '@'）都会立刻返回 None，把三层嵌套 match 压成两行平直代码。",
        "对 \"a@\" 这种带 '@' 但域名为空的脏数据额外判断 domain.is_empty()，或者用 .filter(|d| !d.is_empty()) 拦截，是严谨边界处理的体现。"
      ],
      think: {
        question: "为什么标准库用 Option<T> 表达可能为空，而不是像 Java/C#/Go 那样允许任何引用为 null / nil？",
        answer: "空指针发明者 Tony Hoare 曾称 null 是「十亿美元的错误」：你永远无法从类型看出一个引用会不会在运行期突然变成 null。而在 Rust 中，&str 保证绝对非空，只有 Option<&str> 才可能为空——编译器强迫调用方显式处理 None，把空指针崩溃从根源消灭。"
      },
      sources: [
        { title: "Rust std: Option 组合子文档", url: "https://doc.rust-lang.org/std/option/enum.Option.html" },
        { title: "The Rust Book: Option 枚举与空值优势", url: "https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html" }
      ],
      tutorial: `### 显式处理「有值」与「缺失」

\`Option<T>\` 是标准库内置枚举，只有两个变体：\`Some(T)\` 与 \`None\`。此外 Rust 编译器还对 \`Option<&T>\` 做了**空指针优化（Niche Optimization）**——它在内存里和裸指针一样大，没有任何额外字节开销！

\`\`\`rust
let raw = Some("  rust@forge.dev ");
let domain = raw
    .map(str::trim)
    .and_then(|s| s.split_once('@'))
    .map(|(_, host)| host)
    .filter(|host| !host.is_empty());
// domain == Some("forge.dev")
\`\`\`

### \`Option<T>\` 常用组合子决策表

| 方法 | 作用 | 什么时候用 |
| --- | --- | --- |
| \`opt?\` | 为 \`None\` 立即提前返回，否则解包 \`T\` | **在返回 \`Option\` 的函数里串多步查找**（最清爽） |
| \`opt.map(f)\` | \`Some(v) -> Some(f(v))\` | 变换不会失败（\`f\` 返回普通值 \`U\`） |
| \`opt.and_then(f)\` | \`Some(v) -> f(v)\` | 下一步**也可能返回 \`Option\`**（避免 \`Option<Option<U>>\`） |
| \`opt.filter(pred)\` | 满足条件保留 \`Some\`，否则变 \`None\` | 顺手过滤空字符串、非正数等边界 |
| \`opt.unwrap_or(d)\` / \`unwrap_or_else(|| ...)\` | 为 \`None\` 时给兜底值 | 有廉价常量用前者；需计算/堆分配用后者（惰性求值） |

> [!WARN] 为什么生产代码要慎用 \`.unwrap()\`？
> \`.unwrap()\` 在遇到 \`None\` 时会直接导致线程 \`panic\` 崩溃。除单元测试和已用不变量严格证明非空的场景外，请优先用 \`?\`、\`unwrap_or\`、\`let Some(v) = ... else { ... }\` 或转换为 \`Result\`。

> [!TIP] 新手最容易混用 \`map\` 与 \`and_then\`
> 记住一句话：闭包返回普通类型 \`U\` 就用 \`map\`；闭包本身返回 \`Option<U>\` 就用 \`and_then\`（类似其他语言的 \`flatMap\`）。

### 实战挑战

实现下面两个函数：
1. \`safe_divide(a: f64, b: f64) -> Option<f64>\`：当 \`b == 0.0\` 返回 \`None\`，否则返回 \`Some(a / b)\`。
2. \`find_user_domain<'a>(users: &'a [(&str, Option<&'a str>)], name: &str) -> Option<&'a str>\`：在 \`users\` 切片中按 \`name\` 查找用户；若找到、其邮箱存在、包含 \`'@'\` 且域名非空，返回 \`'@'\` 后面的域名部分（例如 \`"alice@rust.org"\` 返回 \`Some("rust.org")\`），否则返回 \`None\`。`,
      starterCode: `fn safe_divide(a: f64, b: f64) -> Option<f64> {
    // TODO: 除数为 0.0 返回 None，否则返回 Some(a / b)
    let _ = (a, b);
    None
}

fn find_user_domain<'a>(users: &'a [(&str, Option<&'a str>)], name: &str) -> Option<&'a str> {
    // TODO: 按 name 查找用户并提取邮箱 '@' 后的域名
    let _ = (users, name);
    None
}

fn main() {
    let users = [("ada", Some("ada@rust.org")), ("bob", None)];
    println!("{:?}, {:?}", safe_divide(10.0, 4.0), find_user_domain(&users, "ada"));
}
`,
      answerCode: `fn safe_divide(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 {
        None
    } else {
        Some(a / b)
    }
}

fn find_user_domain<'a>(users: &'a [(&str, Option<&'a str>)], name: &str) -> Option<&'a str> {
    let (_, email) = users.iter().find(|(u, _)| *u == name)?;
    let (_, domain) = (*email)?.split_once('@')?;
    if domain.is_empty() {
        None
    } else {
        Some(domain)
    }
}

fn main() {
    let users = [("ada", Some("ada@rust.org")), ("bob", None)];
    println!("{:?}, {:?}", safe_divide(10.0, 4.0), find_user_domain(&users, "ada"));
}
`,
      testCases: [
        {
          id: "case_divide",
          title: "安全除法与除零拦截",
          preview: "safe_divide(10.0, 4.0)==Some(2.5), safe_divide(1.0, 0.0)==None",
          code: "assert_eq!(safe_divide(10.0, 4.0), Some(2.5));\nassert_eq!(safe_divide(1.0, 0.0), None);"
        },
        {
          id: "case_domain_found",
          title: "查找有效邮箱域名",
          preview: 'find_user_domain(users, "ada") == Some("rust.org")',
          code: 'let users = [("ada", Some("ada@rust.org")), ("bob", None), ("eve", Some("invalid"))];\nassert_eq!(find_user_domain(&users, "ada"), Some("rust.org"));'
        },
        {
          id: "case_domain_missing",
          title: "无用户、无邮箱或无 @ 均返回 None",
          preview: 'bob / eve / ghost => None',
          code: 'let users = [("ada", Some("ada@rust.org")), ("bob", None), ("eve", Some("invalid")), ("empty", Some("a@"))];\nassert_eq!(find_user_domain(&users, "bob"), None);\nassert_eq!(find_user_domain(&users, "eve"), None);\nassert_eq!(find_user_domain(&users, "empty"), None);\nassert_eq!(find_user_domain(&users, "ghost"), None);'
        }
      ]
    },
    {
      id: 14,
      stage: 3,
      title: "Result<T, E> 与 ? 错误传播",
      difficulty: "核心",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "分清可恢复错误 Result<T, E> 与不可恢复错误 panic! 的工程边界",
        "设计语义精准的自定义错误枚举，并用 ok_or / map_err 转换底层错误",
        "理解 ? 运算符背后的展开机制，用辅助函数让错误传播如铁路般清晰"
      ],
      hint: "先用 input.split_once(':').ok_or(PortError::MissingColon)? 拆出左右两段，再抽一个辅助函数 parse_port 检查数字解析与非零，最后校验 start <= end。",
      hints: [
        "把单端口解析抽成私有辅助函数 fn parse_port(raw: &str) -> Result<u16, PortError>，里面依次做 trim().parse().map_err(...)? 和 port == 0 校验。",
        "在 parse_port_range 中，split_once(':') 返回 Option，调用 .ok_or(PortError::MissingColon)? 即可无缝桥接为 Result。",
        "分别 let start = parse_port(left)?; let end = parse_port(right)?;，最后拦截 if start > end { return Err(PortError::InvertedRange); }。"
      ],
      solutionNotes: [
        "把单端口校验抽成辅助函数 parse_port 后，左右两个端口共用完全一致的去空白、解析 u16、防 0 端口逻辑，零重复代码。",
        "ok_or 把 Option 转为 Result，map_err 把标准库 ParseIntError 映射为业务枚举 PortError，两者再配合 ? 构成了 Rust 最经典的「铁路式错误处理」。"
      ],
      think: {
        question: "同样是把错误向上传递，Rust 的 Result + ? 相比 Java/C++/Python 的 try-catch 异常机制有什么工程优势？",
        answer: "第一，函数签名直接诚实暴露「我会失败，且失败原因只有这几种」，调用方不可能忘记处理；第二，每一处可能提前返回的传播点都由肉眼可见的 ? 标出，没有看不见的隐式控制流跳转，极大提升了高可靠后端代码的审查确定性。"
      },
      sources: [
        { title: "The Rust Book: 用 Result 处理可恢复错误", url: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html" },
        { title: "Rust std: Result 常用转换方法", url: "https://doc.rust-lang.org/std/result/enum.Result.html" }
      ],
      tutorial: `### 让错误成为类型系统的一等公民

\`Result<T, E>\` 表示一次可能成功（\`Ok(T)\`）也可能失败（\`Err(E)\`）的操作。\`?\` 运算符本质上是下面这段 \`match\` 的语法糖：

\`\`\`rust
// let port = parse_port(left)?;  等价于：
let port = match parse_port(left) {
    Ok(v) => v,
    Err(e) => return Err(e.into()), // 若错误类型实现了 From，还能自动转换！
};
\`\`\`

### 两个高频桥接方法：\`ok_or\` 与 \`map_err\`

\`\`\`rust
fn parse_positive(s: &str) -> Result<u16, PortError> {
    let n: u16 = s.trim().parse().map_err(|_| PortError::InvalidNumber)?;
    if n == 0 {
        return Err(PortError::ZeroPort);
    }
    Ok(n)
}
\`\`\`

### \`Result\` vs \`panic!\` 工程选型表

| 机制 | 适用情形 | 典型例子 |
| --- | --- | --- |
| \`Result<T, E>\` | **预期可能发生**的外部或业务失败（首选） | 用户输入非法、配置解析失败、网络超时、文件不存在 |
| \`panic!\` | **程序自身 Bug** 或无法继续的致命不变量破坏 | 数组越界、测试断言失败、无法恢复的内部状态损坏 |

> [!TIP] 把 \`Option\` 桥接进 \`Result\` 链
> 像 \`split_once(':')\` 这样返回 \`Option\` 的方法，在 \`Result\` 函数里不能直接写 \`?\`，只需补上 \`.ok_or(PortError::MissingColon)?\`（若构造错误开销大则用 \`.ok_or_else(|| ...)?\`）即可无缝衔接。

> [!WARN] 注意检查错误判断的先后顺序
> 只有先确认存在 \`':'\`（\`MissingColon\`），再解析两端数字（\`InvalidNumber\`）、再检验端口非零（\`ZeroPort\`），最后比较大小（\`InvertedRange\`），各类错误才能按语义精确归因。

### 实战挑战

给定错误枚举 \`PortError\`，实现 \`parse_port_range(input: &str) -> Result<(u16, u16), PortError>\`：
1. \`input\` 必须形如 \`"start:end"\`（允许两端空白）；若缺少 \`':'\`，返回 \`Err(PortError::MissingColon)\`。
2. 两侧必须都能解析为有效 \`u16\`，否则返回 \`Err(PortError::InvalidNumber)\`。
3. 任一端口为 \`0\` 返回 \`Err(PortError::ZeroPort)\`。
4. 若 \`start > end\` 返回 \`Err(PortError::InvertedRange)\`。
5. 全部合法则返回 \`Ok((start, end))\`。`,
      starterCode: `#[derive(Debug, PartialEq)]
enum PortError {
    MissingColon,
    InvalidNumber,
    ZeroPort,
    InvertedRange,
}

fn parse_port_range(input: &str) -> Result<(u16, u16), PortError> {
    // TODO: 拆分 start:end，校验数字、非零及 start <= end
    let _ = input;
    Err(PortError::MissingColon)
}

fn main() {
    println!("{:?}", parse_port_range("8080:8090"));
    println!("{:?}", parse_port_range("9000:8000"));
}
`,
      answerCode: `#[derive(Debug, PartialEq)]
enum PortError {
    MissingColon,
    InvalidNumber,
    ZeroPort,
    InvertedRange,
}

fn parse_port(raw: &str) -> Result<u16, PortError> {
    let port: u16 = raw.trim().parse().map_err(|_| PortError::InvalidNumber)?;
    if port == 0 {
        return Err(PortError::ZeroPort);
    }
    Ok(port)
}

fn parse_port_range(input: &str) -> Result<(u16, u16), PortError> {
    let (left, right) = input.split_once(':').ok_or(PortError::MissingColon)?;
    let start = parse_port(left)?;
    let end = parse_port(right)?;
    if start > end {
        return Err(PortError::InvertedRange);
    }
    Ok((start, end))
}

fn main() {
    println!("{:?}", parse_port_range("8080:8090"));
    println!("{:?}", parse_port_range("9000:8000"));
}
`,
      testCases: [
        {
          id: "case_valid_range",
          title: "合法端口范围与单端口",
          preview: '"8080:8090" => Ok((8080,8090)), " 443 : 443 " => Ok((443,443))',
          code: 'assert_eq!(parse_port_range("8080:8090"), Ok((8080, 8090)));\nassert_eq!(parse_port_range(" 443 : 443 "), Ok((443, 443)));'
        },
        {
          id: "case_syntax_errors",
          title: "缺冒号与非法数字",
          preview: '"8080" => MissingColon, "80:abc" / "80:70000" => InvalidNumber',
          code: 'assert_eq!(parse_port_range("8080"), Err(PortError::MissingColon));\nassert_eq!(parse_port_range("80:abc"), Err(PortError::InvalidNumber));\nassert_eq!(parse_port_range("80:70000"), Err(PortError::InvalidNumber));'
        },
        {
          id: "case_logic_errors",
          title: "零端口与区间倒置",
          preview: '"0:80" => ZeroPort, "9000:8000" => InvertedRange',
          code: 'assert_eq!(parse_port_range("0:80"), Err(PortError::ZeroPort));\nassert_eq!(parse_port_range("9000:8000"), Err(PortError::InvertedRange));'
        }
      ]
    },
    {
      id: 15,
      stage: 3,
      title: "阶段实战 · 结构化配置解析器",
      difficulty: "实战",
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "综合串联 struct、enum、Option、Result 与 ? 错误传播",
        "构建面向 1-based 行号的清晰配置错误报告，取代模糊字符串报错",
        "掌握空行/# 注释跳过、split_once('=') 切分与默认值覆盖模式"
      ],
      hint: "遍历 raw.lines().enumerate() 得到 (idx, line)，行号是 idx + 1。先 trim() 跳过空行和 '#' 注释，再用 split_once('=') 拆分键值并按字段校验。",
      hints: [
        "先构造带默认值的 let mut cfg = AppConfig { host: \"localhost\".into(), port: 3000, debug: false };。",
        "用 for (idx, line) in raw.lines().enumerate() 遍历；let line_no = idx + 1;，若 trimmed.is_empty() || trimmed.starts_with('#') 直接 continue。",
        "使用 trimmed.split_once('=').ok_or((line_no, ConfigError::BadSyntax))? 拆出 key 和 val（各自 trim()），再在 match key 中逐项校验 host / port（须非 0）/ debug / 未知键。"
      ],
      solutionNotes: [
        "raw.lines() 同时兼容 Unix（\\n）与 Windows（\\r\\n）换行符，且返回指向原文本的零拷贝 &str 切片。",
        "使用 split_once('=') 而非 split('=')，即使将来配置值本身包含 '=' 号（例如连接串参数）也不会被错误截断。"
      ],
      think: {
        question: "在解析多行文本时，为什么返回 (usize, ConfigError) 带上 1-based 行号比只返回 String 错误消息好得多？",
        answer: "真实配置文件动辄上百行，带精确行号让排障一步到位；而结构化错误枚举 ConfigError 让调用方和单元测试能精确匹配每种失败类型，不必靠脆弱的字符串 contains 去猜出错原因。"
      },
      sources: [
        { title: "Rust std: str::lines", url: "https://doc.rust-lang.org/std/primitive.str.html#method.lines" },
        { title: "Rust std: str::split_once", url: "https://doc.rust-lang.org/std/primitive.str.html#method.split_once" }
      ],
      tutorial: `### 阶段 3 综合实战：把状态与错误全部类型化

解析 \`.env\` / \`INI\` 风格的键值配置，是 CLI 工具和后端服务最常见的任务之一：

\`\`\`text
# 服务配置
host = 127.0.0.1
port = 8080
debug = true
\`\`\`

### 解析管线的四步标准架构

| 步骤 | 做法 | 失败时返回 |
| --- | --- | --- |
| 1. 逐行编号 | \`raw.lines().enumerate()\`（\`line_no = idx + 1\`） | 空行或 \`#\` 开头直接 \`continue\` |
| 2. 切分键值 | \`trimmed.split_once('=')\` | \`Err((line_no, ConfigError::BadSyntax))\` |
| 3. 路由键名 | \`match key { "host" => ..., "port" => ..., "debug" => ... }\` | 未知键报 \`ConfigError::UnknownKey\` |
| 4. 校验并写入 | 分别检查非空字符串、\`1..=65535\` 端口、严格布尔值 | 非法值报 \`ConfigError::InvalidValue\` |

\`\`\`rust
// 用 ? 配合元组错误把每行校验写得干净利落：
let (k, v) = trimmed
    .split_once('=')
    .ok_or((line_no, ConfigError::BadSyntax))?;
\`\`\`

> [!WARN] 不要忘了拦截 \`port = 0\` 与空 \`host =\`
> \`"0".parse::<u16>()\` 在语法上是合法的 \`u16\`，但业务要求端口在 \`1..=65535\`；同样 \`host =\` 等号右侧为空串时也必须返回 \`ConfigError::InvalidValue\`。

> [!TIP] 为什么 \`debug\` 不用 \`val.parse::<bool>()\`？
> 虽然 \`"true".parse::<bool>()\` 与手写 \`match val { "true" => true, "false" => false, _ => ... }\` 在这里等价，但显式 \`match\` 能一眼看清允许的合法词集合（例如将来要兼容 \`"1"\` / \`"on"\` 时极易扩展）。

### 实战挑战

实现 \`parse_config(raw: &str) -> Result<AppConfig, (usize, ConfigError)>\`：
- 默认值：\`host: "localhost"\`、\`port: 3000\`、\`debug: false\`。
- 逐行读取（行号从 \`1\` 开始）：
  - 去除首尾空白后，空行或以 \`'#'\` 开头的注释行跳过。
  - 若行中不含 \`'='\`, 返回 \`Err((line_no, ConfigError::BadSyntax))\`。
  - 拆分 \`key = value\`（均去除首尾空白）：
    - \`"host"\`：值不能为空（为空返回 \`ConfigError::InvalidValue\`）。
    - \`"port"\`：须为 \`1..=65535\` 的 \`u16\`（否则 \`ConfigError::InvalidValue\`）。
    - \`"debug"\`：须为 \`"true"\` 或 \`"false"\`（否则 \`ConfigError::InvalidValue\`）。
    - 其他未知键：返回 \`Err((line_no, ConfigError::UnknownKey))\`。`,
      starterCode: `#[derive(Debug, PartialEq)]
struct AppConfig {
    host: String,
    port: u16,
    debug: bool,
}

#[derive(Debug, PartialEq)]
enum ConfigError {
    BadSyntax,
    UnknownKey,
    InvalidValue,
}

fn parse_config(raw: &str) -> Result<AppConfig, (usize, ConfigError)> {
    // TODO: 逐行解析配置并返回 AppConfig 或 (1-based 行号, ConfigError)
    let _ = raw;
    Ok(AppConfig {
        host: String::from("localhost"),
        port: 3000,
        debug: false,
    })
}

fn main() {
    let sample = "# app\nhost = 0.0.0.0\nport = 8080\ndebug = true\n";
    println!("{:?}", parse_config(sample));
}
`,
      answerCode: `#[derive(Debug, PartialEq)]
struct AppConfig {
    host: String,
    port: u16,
    debug: bool,
}

#[derive(Debug, PartialEq)]
enum ConfigError {
    BadSyntax,
    UnknownKey,
    InvalidValue,
}

fn parse_config(raw: &str) -> Result<AppConfig, (usize, ConfigError)> {
    let mut cfg = AppConfig {
        host: String::from("localhost"),
        port: 3000,
        debug: false,
    };

    for (idx, line) in raw.lines().enumerate() {
        let line_no = idx + 1;
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        let (k, v) = trimmed
            .split_once('=')
            .ok_or((line_no, ConfigError::BadSyntax))?;
        let key = k.trim();
        let val = v.trim();
        match key {
            "host" => {
                if val.is_empty() {
                    return Err((line_no, ConfigError::InvalidValue));
                }
                cfg.host = val.to_string();
            }
            "port" => {
                let p: u16 = val.parse().map_err(|_| (line_no, ConfigError::InvalidValue))?;
                if p == 0 {
                    return Err((line_no, ConfigError::InvalidValue));
                }
                cfg.port = p;
            }
            "debug" => {
                cfg.debug = match val {
                    "true" => true,
                    "false" => false,
                    _ => return Err((line_no, ConfigError::InvalidValue)),
                };
            }
            _ => return Err((line_no, ConfigError::UnknownKey)),
        }
    }

    Ok(cfg)
}

fn main() {
    let sample = "# app\nhost = 0.0.0.0\nport = 8080\ndebug = true\n";
    println!("{:?}", parse_config(sample));
}
`,
      testCases: [
        {
          id: "case_valid_cfg",
          title: "完整配置含注释与空行",
          preview: "host=0.0.0.0, port=8080, debug=true",
          code: 'let raw = "# comment\\n\\nhost = 0.0.0.0\\nport = 8080\\ndebug = true\\n";\nassert_eq!(parse_config(raw), Ok(AppConfig { host: "0.0.0.0".into(), port: 8080, debug: true }));'
        },
        {
          id: "case_defaults",
          title: "空配置沿用默认值",
          preview: '"" => localhost:3000 debug=false',
          code: 'assert_eq!(parse_config("# only comment\\n"), Ok(AppConfig { host: "localhost".into(), port: 3000, debug: false }));'
        },
        {
          id: "case_error_lines",
          title: "精准报告行号与错误类别",
          preview: "BadSyntax / UnknownKey / InvalidValue 均带准确行号",
          code: 'assert_eq!(parse_config("host=ok\\nbadline"), Err((2, ConfigError::BadSyntax)));\nassert_eq!(parse_config("host=ok\\ntimeout=5"), Err((2, ConfigError::UnknownKey)));\nassert_eq!(parse_config("port=0"), Err((1, ConfigError::InvalidValue)));\nassert_eq!(parse_config("debug=yes"), Err((1, ConfigError::InvalidValue)));'
        }
      ]
    },

    // =========================================================================
    // 阶段 4 · 集合、泛型、Trait 与生命周期（16–20）
    // =========================================================================
    {
      id: 16,
      stage: 4,
      title: "Vec<T> 与 String 进阶操作",
      difficulty: "核心",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "理解 Vec<T> 的 len vs capacity 扩容机制，养成 with_capacity 预分配意识",
        "利用 HashSet::insert 返回 bool 的特性写出 O(n) 保序全局去重",
        "牢记 String 是合法 UTF-8 的 Vec<u8> 封装，熟练用 .chars() 安全处理多字节字符"
      ],
      hint: "compact_unique 用 HashSet::with_capacity 记录已见元素（seen.insert(n) 返回 true 表示首次出现）；reverse_chars 直接用 s.chars().rev().collect()。",
      hints: [
        "HashSet::insert(n) 在元素尚未存在时插入并返回 true，已存在则返回 false——正好一行 if seen.insert(n) { out.push(n); } 完成保序去重。",
        "用 Vec::with_capacity(nums.len()) 和 HashSet::with_capacity(nums.len()) 提前预留空间，避免推送途中反复扩容拷贝。",
        "reverse_chars 切勿操作字节数组，直接 s.chars().rev().collect() 即可按 Unicode 标量安全反转并收集为 String。"
      ],
      solutionNotes: [
        "Vec::with_capacity 与 HashSet::with_capacity 把最坏情况的多次堆扩容压缩为一次，这是高频集合代码的必备优化习惯。",
        "s.chars().rev().collect() 依托 Chars 实现的 DoubleEndedIterator，反向逐字符解码 UTF-8，对中文、emoji 和英文全部安全。"
      ],
      think: {
        question: "标准库自带 Vec::dedup()，为什么本题不能直接用 dedup() 去重？",
        answer: "Vec::dedup() 只移除「相邻」的重复元素（例如 [3, 1, 3] 调用 dedup() 后仍是 [3, 1, 3]）；如果先 sort() 再 dedup() 虽然能全局去重，但会破坏原始首次出现顺序。结合 HashSet::insert 既能 O(n) 全局去重，又严格保持首次出现的顺序。"
      },
      sources: [
        { title: "The Rust Book: 常见集合 Vec 与 String", url: "https://doc.rust-lang.org/book/ch08-01-vectors.html" },
        { title: "The Rust Book: UTF-8 字符串深入解析", url: "https://doc.rust-lang.org/book/ch08-02-strings.html" }
      ],
      tutorial: `### \`Vec<T>\` 内存布局：\`len\` 与 \`capacity\`

\`Vec<T>\` 和 \`String\` 底层同宗同源（\`String\` 内部本质上就是保证合法 UTF-8 的 \`Vec<u8>\`），都在栈上保存 \`(ptr, len, capacity)\`，数据连续排布在堆上：

- **\`len\`**：当前实际装了多少个元素（对 \`String\` 而言是**字节数**而非字符数！）。
- **\`capacity\`**：当前堆内存最多能装多少个元素；一旦 \`push\` 超出容量，\`Vec\` 会申请更大的连续内存并搬移全部元素。

\`\`\`rust
use std::collections::HashSet;

// 已知结果最多不超过 nums.len()，提前预分配容量避免中途多次扩容
let mut seen = HashSet::with_capacity(nums.len());
let mut out = Vec::with_capacity(nums.len());
for &n in nums {
    if seen.insert(n) { // 首次出现返回 true，重复返回 false
        out.push(n);
    }
}
\`\`\`

### \`String\` 的三种遍历视角

| 视角方法 | 产出类型 | 示例 \`"你好R"\` 的长度 | 适用场景 |
| --- | --- | --- | --- |
| \`.bytes()\` | \`u8\` 字节 | \`7\`（3 + 3 + 1） | 协议编解码、校验和、纯 ASCII 处理 |
| \`.chars()\` | \`char\` 标量值 | \`3\`（\`'你'\`、\`'好'\`、\`'R'\`） | **字符计数、反转、逐字过滤** |
| \`.len()\` | 字节总数 \`usize\` | \`7\` | 预分配容量、判断是否为空（更推荐 \`.is_empty()\`） |

> [!WARN] 千万别对 \`String\` 按字节反转！
> 汉字 \`'你'\` 的 UTF-8 编码是 3 个字节 \`[0xE4, 0xBD, 0xA0]\`。如果按字节倒序变成 \`[0xA0, 0xBD, 0xE4]\`，就会得到非法 UTF-8 乱码。反转字符串务必走 \`.chars().rev().collect()\`。

> [!TIP] 高频 \`Vec\` 实用方法速记
> - \`vec.retain(|&x| x > 0)\`：原地按条件保留元素，不额外分配新 \`Vec\`。
> - \`vec.pop() -> Option<T>\`：安全弹出末尾元素，空向量返回 \`None\`。

### 实战挑战

实现以下两个函数：
1. \`compact_unique(nums: &[i32]) -> Vec<i32>\`：全局去重，同时严格**保留每个数字首次出现的顺序**。
2. \`reverse_chars(s: &str) -> String\`：按 Unicode 字符（\`char\`）反转字符串，同时兼容英文与中文。`,
      starterCode: `use std::collections::HashSet;

fn compact_unique(nums: &[i32]) -> Vec<i32> {
    // TODO: 保留首次出现顺序的 O(n) 全局去重
    let _ = (nums, HashSet::<i32>::new());
    Vec::new()
}

fn reverse_chars(s: &str) -> String {
    // TODO: 按 Unicode 字符顺序反转字符串
    let _ = s;
    String::new()
}

fn main() {
    println!("{:?}", compact_unique(&[3, 1, 3, 2, 1, 4]));
    println!("{}", reverse_chars("你好Rust"));
}
`,
      answerCode: `use std::collections::HashSet;

fn compact_unique(nums: &[i32]) -> Vec<i32> {
    let mut seen = HashSet::with_capacity(nums.len());
    let mut out = Vec::with_capacity(nums.len());
    for &n in nums {
        if seen.insert(n) {
            out.push(n);
        }
    }
    out
}

fn reverse_chars(s: &str) -> String {
    s.chars().rev().collect()
}

fn main() {
    println!("{:?}", compact_unique(&[3, 1, 3, 2, 1, 4]));
    println!("{}", reverse_chars("你好Rust"));
}
`,
      testCases: [
        {
          id: "case_unique_order",
          title: "保序全局去重",
          preview: "[3,1,3,2,1,4] => [3,1,2,4]",
          code: "assert_eq!(compact_unique(&[3, 1, 3, 2, 1, 4]), vec![3, 1, 2, 4]);\nassert_eq!(compact_unique(&[]), vec![]);"
        },
        {
          id: "case_unique_negatives",
          title: "负数与全重复边界",
          preview: "[-2, -2, 0, -2, 5, 0] => [-2, 0, 5]",
          code: "assert_eq!(compact_unique(&[-2, -2, 0, -2, 5, 0]), vec![-2, 0, 5]);\nassert_eq!(compact_unique(&[7, 7, 7]), vec![7]);"
        },
        {
          id: "case_reverse_utf8",
          title: "中英文与 Emoji UTF-8 安全反转",
          preview: 'reverse_chars("你好Rust🦀") == "🦀tsuR好你"',
          code: 'assert_eq!(reverse_chars("你好Rust"), "tsuR好你");\nassert_eq!(reverse_chars("你好Rust🦀"), "🦀tsuR好你");\nassert_eq!(reverse_chars(""), "");'
        }
      ]
    },
    {
      id: 17,
      stage: 4,
      title: "HashMap 与 Entry API",
      difficulty: "核心",
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "用 entry(key).or_insert(0) 单次哈希定位完成插入或累加",
        "分清 HashMap 与 BTreeMap 的适用边界及 SipHash 随机遍历特性",
        "掌握 Ordering::then_with 实现 100% 确定性的多条件决胜排序"
      ],
      hint: "word_frequency 对每个小写词执行 *freq.entry(word.to_lowercase()).or_insert(0) += 1；top_word 用 max_by 比较 c1.cmp(c2).then_with(|| w2.cmp(w1))。",
      hints: [
        "word_frequency 中使用 freq.entry(word.to_lowercase()).or_insert(0) 获取 &mut usize，再解引用加 1。",
        "top_word 直接复用 word_frequency(text).into_iter().max_by(...) 即可一步找出冠军，甚至无需额外 sort 整个列表。",
        "注意 max_by 的并列方向：频次高的胜出用 c1.cmp(c2)，频次相同时字典序「更小」的胜出，因此第二个比较要反写为 w2.cmp(w1)！"
      ],
      solutionNotes: [
        "freq.into_iter().max_by(...) 在 O(k) 时间内单趟扫描出频次最高项，比先 collect 成 Vec 再排序（O(k log k)）更高效。",
        "c1.cmp(c2).then_with(|| w2.cmp(w1)) 利用 Ordering 组合子：先比频次升序取最大，平手时再比词典序倒序取最大（即字典序最小）。"
      ],
      think: {
        question: "为什么 Rust 的 HashMap 默认采用 SipHash 哈希算法，导致每次运行遍历顺序都不同？",
        answer: "固定哈希函数容易遭到 HashDoS 攻击（攻击者构造大量碰撞键让查找退化为 O(n²) 拖垮服务器）。Rust 默认加随机种子配合 SipHash 兼顾安全与性能；同时也提醒我们：业务逻辑绝不能依赖 HashMap 的遍历顺序，需要有序时请用 BTreeMap 或显式比较。"
      },
      sources: [
        { title: "The Rust Book: HashMap 哈希映射", url: "https://doc.rust-lang.org/book/ch08-03-hash-maps.html" },
        { title: "Rust std: HashMap::entry 文档", url: "https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.entry" }
      ],
      tutorial: `### 优雅的 \`Entry\` API：告别二次哈希查找

在很多语言里写词频统计，往往要先查一次 \`contains_key\` 再 \`get_mut\` / \`insert\`。Rust 的 \`Entry\` 枚举把「槽位已占用（\`Occupied\`）」和「槽位空闲（\`Vacant\`）」统一封装，**一次哈希定位直达可变引用**：

\`\`\`rust
use std::collections::HashMap;

let mut freq: HashMap<String, usize> = HashMap::new();
for word in text.split_whitespace() {
    *freq.entry(word.to_lowercase()).or_insert(0) += 1;
}
\`\`\`

### \`Entry\` 家族与 \`HashMap\` vs \`BTreeMap\`

| 对比 / API | 行为与特点 | 适用场景 |
| --- | --- | --- |
| \`.or_insert(val)\` | 键不存在时插入默认常量并返回 \`&mut V\` | 数字累加、轻量默认值 |
| \`.or_insert_with(\|\| ...)\` | 键不存在时**惰性调用闭包**构造值 | 构造开销大（如新建带容量 \`Vec\`） |
| \`.or_default()\` | 插入 \`V::default()\`（如 \`0\`、\`Vec::new()\`） | 简洁分组聚合 |
| \`HashMap<K, V>\` | 平均 \`O(1)\` 查找，迭代**无序**，要求 \`K: Eq + Hash\` | 词频统计、缓存、去重映射 |
| \`BTreeMap<K, V>\` | \`O(log n)\` 查找，按键**天然升序**，要求 \`K: Ord\` | 区间查询、稳定有序导出（如第 28 章任务引擎） |

> [!WARN] 警惕依赖 \`HashMap\` 遍历顺序的隐蔽 Bug
> 当两个单词出现次数相同时，直接用 \`max_by_key(|(_, c)| *c)\` 每次跑出的结果可能随机漂移！必须用 \`c1.cmp(c2).then_with(|| w2.cmp(w1))\` 写明并列时的确定性决胜规则。

> [!TIP] 用 \`into_iter()\` 省掉一次键字符串拷贝
> 在 \`top_word\` 中，局部 \`freq\` 映射用完就会销毁，调用 \`freq.into_iter()\` 可以直接把获胜的 \`String\` 所有权移出来返回，无需 \`.clone()\`。

### 实战挑战

实现以下两个函数：
1. \`word_frequency(text: &str) -> HashMap<String, usize>\`：按空白拆分并统一转为小写，统计每个词的出现次数。
2. \`top_word(text: &str) -> Option<(String, usize)>\`：返回出现次数最多的 \`(词, 次数)\`；若次数并列，取字典序更小的词；文本无单词时返回 \`None\`。`,
      starterCode: `use std::collections::HashMap;

fn word_frequency(text: &str) -> HashMap<String, usize> {
    // TODO: 使用 entry().or_insert(0) 统计小写词频
    let _ = text;
    HashMap::new()
}

fn top_word(text: &str) -> Option<(String, usize)> {
    // TODO: 找出频次最高的词；并列时取字典序较小者
    let _ = text;
    None
}

fn main() {
    let text = "Rust rust go Go rust";
    println!("freq={:?}", word_frequency(text));
    println!("top={:?}", top_word(text));
}
`,
      answerCode: `use std::collections::HashMap;

fn word_frequency(text: &str) -> HashMap<String, usize> {
    let mut freq = HashMap::new();
    for word in text.split_whitespace() {
        *freq.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    freq
}

fn top_word(text: &str) -> Option<(String, usize)> {
    let freq = word_frequency(text);
    freq.into_iter().max_by(|(w1, c1), (w2, c2)| {
        c1.cmp(c2).then_with(|| w2.cmp(w1))
    })
}

fn main() {
    let text = "Rust rust go Go rust";
    println!("freq={:?}", word_frequency(text));
    println!("top={:?}", top_word(text));
}
`,
      testCases: [
        {
          id: "case_freq",
          title: "忽略大小写词频计数",
          preview: '"Rust rust go Go rust" => rust:3, go:2',
          code: 'let m = word_frequency("Rust rust go Go rust");\nassert_eq!(m.get("rust"), Some(&3));\nassert_eq!(m.get("go"), Some(&2));\nassert_eq!(m.len(), 2);'
        },
        {
          id: "case_top_tiebreak",
          title: "高频词与并列字典序决胜",
          preview: '"beta alpha beta alpha" => Some(("alpha", 2))',
          code: 'assert_eq!(top_word("Rust rust go Go rust"), Some(("rust".into(), 3)));\nassert_eq!(top_word("beta alpha beta alpha"), Some(("alpha".into(), 2)));'
        },
        {
          id: "case_top_empty",
          title: "空文本返回 None",
          preview: 'top_word("   ") == None',
          code: 'assert_eq!(top_word("   "), None);'
        }
      ]
    },
    {
      id: 18,
      stage: 4,
      title: "泛型与 Trait 约束",
      difficulty: "进阶",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "理解编译期单态化（Monomorphization），写出零运行时开销的泛型函数与结构体",
        "用 Trait Bound 与 where 子句精确声明最小能力约束（避免滥加 Copy / Clone）",
        "掌握条件 impl 块（impl<T: PartialOrd> Pair<T>）与 Turbofish 显式类型标注"
      ],
      hint: "largest 返回切片最大元素的引用 Option<&T>，因此无需 T: Copy；Pair::ordered 在 self.first <= self.second 时直接返回 self，否则交换两个字段构造 Self。",
      hints: [
        "largest 中先 let mut best = list.first()?;（空切片直接返回 None），再遍历 for item in &list[1..] 比较 if item > best { best = item; }。",
        "因为全程只移动引用 &T，所以哪怕 T 是不能 Copy 的 String，largest(&words) 也能零拷贝运行！",
        "Pair::ordered(self) 拥有 self 所有权，按顺序直接返回 self，逆序则把 self.second 与 self.first 移入新 Self { first: self.second, second: self.first }。"
      ],
      solutionNotes: [
        "返回 Option<&T> 而非 Option<T> 是泛型 API 设计的典范：把约束收窄到最小集 T: PartialOrd，无需强迫调用方实现 Copy 或 Clone。",
        "Pair<T> 把 new 放在无约束 impl<T> 中、把 ordered 放在条件块 impl<T: PartialOrd> 中，让不可比较的类型也能构造 Pair，而可比较类型自动解锁 ordered()。"
      ],
      think: {
        question: "Rust 泛型在运行期会有 Java 那样类型擦除后的装箱开销，或者虚表查找开销吗？",
        answer: "完全没有。Rust 在编译期执行单态化（Monomorphization）：你用 i32 和 String 各调了一次 largest，编译器就会分别生成两份针对 i32 和 String 特化的机器码，性能与手写两份具体函数 100% 相同。"
      },
      sources: [
        { title: "The Rust Book: 泛型数据类型", url: "https://doc.rust-lang.org/book/ch10-01-syntax.html" },
        { title: "Rust by Example: where 子句与泛型约束", url: "https://doc.rust-lang.org/rust-by-example/generics/where.html" }
      ],
      tutorial: `### 零成本泛型 + 精准能力约束（Trait Bound）

在 C++ 模板里，类型不支持某个操作要等实例化才爆出几百行报错；Rust 则要求在函数签名上通过 **Trait Bound** 提前声明「我需要 \`T\` 具备什么能力」，契约清晰且报错精确：

\`\`\`rust
fn largest<T: PartialOrd>(list: &[T]) -> Option<&T> {
    let mut best = list.first()?;
    for item in &list[1..] {
        if item > best {
            best = item;
        }
    }
    Some(best)
}
\`\`\`

当约束较多时，把它们移到 \`where\` 子句可读性更好：

\`\`\`rust
fn summarize<T, U>(a: &T, b: &U) -> String
where
    T: std::fmt::Display + PartialOrd,
    U: std::fmt::Debug,
{
    format!("{a} / {b:?}")
}
\`\`\`

### 标准库高频基础 Trait 速查

| Trait | 赋予的能力 | 细节提示 |
| --- | --- | --- |
| \`PartialEq\` / \`Eq\` | \`==\` 与 \`!=\` 判等 | \`f64\` 因 \`NaN != NaN\` 只实现 \`PartialEq\`，不实现 \`Eq\` |
| \`PartialOrd\` / \`Ord\` | \`<\`、\`<=\`、\`>\`、\`>=\` 比较 | 兼容浮点比较用 \`PartialOrd\`；做 \`BTreeMap\` 键或 \`sort()\` 需 \`Ord\` |
| \`Clone\` / \`Copy\` | 显式深拷贝 / 隐式栈按位复制 | 写泛型函数能借用 \`&T\` 就别要求 \`T: Clone\` |

### 条件 \`impl\` 块与 Turbofish 语法 \`::<T>\`

\`\`\`rust
impl<T: PartialOrd> Pair<T> {
    // 只有当 T 支持比较时，Pair<T> 才拥有这个方法
    fn max(&self) -> &T {
        if self.first >= self.second { &self.first } else { &self.second }
    }
}
\`\`\`

> [!TIP] 认识 Turbofish 语法 \`largest::<i32>(&[])\`
> 当传入空切片 \`&[]\` 时，编译器不知道元素类型 \`T\` 是什么，只需在函数名后写 \`::<i32>\`（形似小鱼）显式告知类型参数即可。

> [!WARN] 为什么 \`largest\` 应该返回 \`Option<&T>\` 而不是 \`Option<T>\`？
> 如果返回拥有所有权的 \`Option<T>\`，你就不得不要求 \`T: Copy\` 或 \`T: Clone\`，导致 \`String\` 等堆类型用起来多一次拷贝甚至直接编译失败。借用切片元素并返回 \`&T\`，零拷贝且通用性拉满。

### 实战挑战

实现：
1. 泛型函数 \`largest<T: PartialOrd>(list: &[T]) -> Option<&T>\`：返回切片中最大元素的引用，空切片返回 \`None\`。
2. 泛型结构体 \`Pair<T>\` 的 \`new(first: T, second: T) -> Self\` 与（在 \`T: PartialOrd\` 约束下的）\`ordered(self) -> Self\`：确保返回的 \`Pair\` 满足 \`first <= second\`（若原顺序相反则交换两个字段）。`,
      starterCode: `#[derive(Debug, PartialEq)]
struct Pair<T> {
    first: T,
    second: T,
}

impl<T> Pair<T> {
    fn new(first: T, second: T) -> Self {
        Self { first, second }
    }
}

impl<T: PartialOrd> Pair<T> {
    fn ordered(self) -> Self {
        // TODO: 若 self.first <= self.second 原样返回，否则交换两者
        self
    }
}

fn largest<T: PartialOrd>(list: &[T]) -> Option<&T> {
    // TODO: 返回切片最大元素的引用
    let _ = list;
    None
}

fn main() {
    println!("{:?}", largest(&[10, 42, 7]));
    println!("{:?}", Pair::new(9, 3).ordered());
}
`,
      answerCode: `#[derive(Debug, PartialEq)]
struct Pair<T> {
    first: T,
    second: T,
}

impl<T> Pair<T> {
    fn new(first: T, second: T) -> Self {
        Self { first, second }
    }
}

impl<T: PartialOrd> Pair<T> {
    fn ordered(self) -> Self {
        if self.first <= self.second {
            self
        } else {
            Self {
                first: self.second,
                second: self.first,
            }
        }
    }
}

fn largest<T: PartialOrd>(list: &[T]) -> Option<&T> {
    let mut best = list.first()?;
    for item in &list[1..] {
        if item > best {
            best = item;
        }
    }
    Some(best)
}

fn main() {
    println!("{:?}", largest(&[10, 42, 7]));
    println!("{:?}", Pair::new(9, 3).ordered());
}
`,
      testCases: [
        {
          id: "case_largest_types",
          title: "同时适配整数、String 与空切片",
          preview: 'largest(&[10,42,7])==Some(&42), largest(&words)==Some(&"rust")',
          code: 'assert_eq!(largest(&[10, 42, 7]), Some(&42));\nlet words = vec![String::from("alpha"), String::from("rust"), String::from("go")];\nassert_eq!(largest(&words), Some(&String::from("rust")));\nassert_eq!(largest::<i32>(&[]), None);'
        },
        {
          id: "case_largest_single_and_float",
          title: "单元素切片与浮点 PartialOrd 兼容",
          preview: "largest(&[99])==Some(&99), largest(&[1.5, 3.25, 2.0])==Some(&3.25)",
          code: "assert_eq!(largest(&[99]), Some(&99));\nassert_eq!(largest(&[1.5_f64, 3.25, 2.0]), Some(&3.25));"
        },
        {
          id: "case_pair_ordered",
          title: "Pair<T>::ordered 升序规整（含相等与 String）",
          preview: 'Pair::new(9, 3).ordered() == Pair::new(3, 9)',
          code: 'assert_eq!(Pair::new(9, 3).ordered(), Pair::new(3, 9));\nassert_eq!(Pair::new(5, 5).ordered(), Pair::new(5, 5));\nassert_eq!(Pair::new(String::from("z"), String::from("a")).ordered(), Pair::new(String::from("a"), String::from("z")));'
        }
      ]
    },
    {
      id: 19,
      stage: 4,
      title: "自定义 Trait、默认实现与 dyn 动态分发",
      difficulty: "进阶",
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "定义行为契约 trait，并用默认方法复用通用逻辑、允许按需重写",
        "彻底分清静态分发（<T: Trait> / impl Trait）与动态分发（&dyn Trait / Box<dyn Trait>）",
        "用 &[&dyn Priceable] 异构切片实现多态计价，用 saturating_sub 消除无符号下溢"
      ],
      hint: "Book 只实现 base_price 即可自动继承默认 final_price；DiscountCourse 重写 final_price 返回 self.price.saturating_sub(self.discount)；total_price 用 items.iter().map(|i| i.final_price()).sum()。",
      hints: [
        "Book 只需要实现必需方法 base_price(&self) -> u32 { self.price }，就会自动获得 Trait 里的默认实现 final_price()。",
        "DiscountCourse 的折扣可能大于原价：直接写 self.price - self.discount 会在无符号 u32 上下溢 panic，请使用 self.price.saturating_sub(self.discount)。",
        "total_price(items: &[&dyn Priceable]) 遍历每个 Trait 对象调用 item.final_price() 并 .sum() 汇总。"
      ],
      solutionNotes: [
        "&dyn Priceable 在内存里是一个由 (data_ptr, vtable_ptr) 组成的胖指针，允许 Book 和 DiscountCourse 两种大小不同的类型共存于同一个切片中。",
        "u32::saturating_sub 在结果小于 0 时饱和停在 0，比手写 if self.discount >= self.price { 0 } else { ... } 更简洁且零分支溢出风险。"
      ],
      think: {
        question: "什么时候该用静态分发 <T: Priceable>，什么时候必须用动态分发 &dyn Priceable？",
        answer: "当集合里全是同一种类型、追求编译器内联优化和极致吞吐时用泛型静态分发；当一个购物车 Vec 或切片需要混合装入 Book、DiscountCourse 等多种不同具体类型（或者插件在运行期才确定）时，就必须使用 Trait 对象（&dyn Trait 或 Box<dyn Trait>）进行动态分发。"
      },
      sources: [
        { title: "The Rust Book: Trait 定义共享行为", url: "https://doc.rust-lang.org/book/ch10-02-traits.html" },
        { title: "The Rust Book: Trait 对象与动态分发", url: "https://doc.rust-lang.org/book/ch17-02-trait-objects.html" }
      ],
      tutorial: `### 用 Trait 组合代替面向对象继承

Rust 的多态基于 **Trait** 而非类继承。Trait 可以同时包含「必须由实现方填写的方法」和「基于必需方法写好的默认实现」：

\`\`\`rust
trait Priceable {
    fn base_price(&self) -> u32;          // 必需方法
    fn final_price(&self) -> u32 {        // 默认方法：调用必需方法，实现方可选择重写
        self.base_price()
    }
}
\`\`\`

### 静态分发 vs 动态分发（\`&dyn Trait\`）核心对比

| 维度 | 静态分发（\`<T: Priceable>\` / \`impl Priceable\`） | 动态分发（\`&dyn Priceable\` / \`Box<dyn Priceable>\`） |
| --- | --- | --- |
| 实现原理 | 编译期单态化，为每个类型生成特化代码 | 运行期胖指针 \`(数据指针, 虚表 vtable 指针)\` |
| 运行开销 | 零开销，可深度内联 | 每次调用多一次极轻量的虚表间接跳转 |
| 异构集合 | 不支持（\`Vec<T>\` 中所有元素必须同类型） | **支持**（\`&[&dyn Priceable]\` 可混装多种类型） |
| 编译产物 | 实例化过多可能略微增大二进制体积 | 二进制更小，适合插件/策略列表 |

\`\`\`rust
fn total_price(items: &[&dyn Priceable]) -> u32 {
    items.iter().map(|item| item.final_price()).sum()
}
\`\`\`

> [!WARN] 无符号整数减法下溢陷阱
> \`30u32 - 80u32\` 在 debug 模式会直接 \`panic\`，在 release 模式会回绕成巨大的 \`4294967246\`！涉及余额、折扣、倒计时等非负扣减时，请养成使用 \`.saturating_sub()\` 的铁律。

> [!TIP] \`dyn\` 关键字的用意
> 早期 Rust 曾省略 \`dyn\`，现在强制显式写出 \`&dyn Trait\`，正是为了让动态分发的成本和类型语义一眼可见。

### 实战挑战

完成以下多态计价模型：
1. 定义 \`trait Priceable\`：必需方法 \`fn base_price(&self) -> u32;\` 和默认方法 \`fn final_price(&self) -> u32\`（默认返回 \`self.base_price()\`）。
2. 为 \`Book { price: u32 }\` 实现 \`Priceable\`（沿用默认 \`final_price\`）。
3. 为 \`DiscountCourse { price: u32, discount: u32 }\` 实现 \`Priceable\`，重写 \`final_price\` 返回 \`self.price.saturating_sub(self.discount)\`（折后最低为 \`0\`）。
4. 实现 \`total_price(items: &[&dyn Priceable]) -> u32\` 汇总所有商品的 \`final_price\`。`,
      starterCode: `trait Priceable {
    fn base_price(&self) -> u32;
    fn final_price(&self) -> u32 {
        self.base_price()
    }
}

struct Book {
    price: u32,
}

struct DiscountCourse {
    price: u32,
    discount: u32,
}

impl Priceable for Book {
    fn base_price(&self) -> u32 {
        // TODO: 返回书籍原价
        0
    }
}

impl Priceable for DiscountCourse {
    fn base_price(&self) -> u32 {
        // TODO: 返回课程原价
        0
    }

    fn final_price(&self) -> u32 {
        // TODO: 重写折后价（使用 saturating_sub 防下溢）
        0
    }
}

fn total_price(items: &[&dyn Priceable]) -> u32 {
    // TODO: 累加所有元素的 final_price()
    let _ = items;
    0
}

fn main() {
    let book = Book { price: 68 };
    let course = DiscountCourse { price: 199, discount: 50 };
    println!("total = {}", total_price(&[&book, &course]));
}
`,
      answerCode: `trait Priceable {
    fn base_price(&self) -> u32;
    fn final_price(&self) -> u32 {
        self.base_price()
    }
}

struct Book {
    price: u32,
}

struct DiscountCourse {
    price: u32,
    discount: u32,
}

impl Priceable for Book {
    fn base_price(&self) -> u32 {
        self.price
    }
}

impl Priceable for DiscountCourse {
    fn base_price(&self) -> u32 {
        self.price
    }

    fn final_price(&self) -> u32 {
        self.price.saturating_sub(self.discount)
    }
}

fn total_price(items: &[&dyn Priceable]) -> u32 {
    items.iter().map(|item| item.final_price()).sum()
}

fn main() {
    let book = Book { price: 68 };
    let course = DiscountCourse { price: 199, discount: 50 };
    println!("total = {}", total_price(&[&book, &course]));
}
`,
      testCases: [
        {
          id: "case_mixed_dyn",
          title: "混合多态切片汇总",
          preview: "Book(68) + DiscountCourse(199 - 50) == 217",
          code: "let b = Book { price: 68 };\nlet c = DiscountCourse { price: 199, discount: 50 };\nassert_eq!(b.final_price(), 68);\nassert_eq!(c.final_price(), 149);\nassert_eq!(total_price(&[&b, &c]), 217);"
        },
        {
          id: "case_discount_floor",
          title: "折扣超出原价不发生无符号下溢",
          preview: "DiscountCourse(30, discount=80).final_price() == 0",
          code: "let free = DiscountCourse { price: 30, discount: 80 };\nassert_eq!(free.base_price(), 30);\nassert_eq!(free.final_price(), 0);\nassert_eq!(total_price(&[&free]), 0);"
        },
        {
          id: "case_empty_and_zero_discount",
          title: "空购物车与零折扣边界",
          preview: "total_price(&[]) == 0, DiscountCourse(100, 0) == 100",
          code: "let full = DiscountCourse { price: 100, discount: 0 };\nassert_eq!(total_price(&[]), 0);\nassert_eq!(total_price(&[&full]), 100);"
        }
      ]
    },
    {
      id: 20,
      stage: 4,
      title: "生命周期标注 'a 与结构体借用",
      difficulty: "进阶",
      challengeType: "fix",
      expectedStarterError: "E0106",
      estimatedMinutes: 18,
      verifyMode: "test",
      goals: [
        "彻底打破误区：生命周期标注从不延长对象存活期，只是向编译器陈述引用约束",
        "熟记三条生命周期省略规则，清楚何时可以省略、何时必须手写 'a（修复 E0106）",
        "掌握持有引用的零拷贝结构体 struct Excerpt<'a> 与 'static 的真实含义"
      ],
      hint: "把 longest 签名改为 fn longest<'a>(x: &'a str, y: &'a str) -> &'a str；Excerpt::from_first_sentence 用 text.split('.').next().unwrap_or(\"\").trim()。",
      hints: [
        "先点「运行」看 E0106 报错：因为 longest 有两个输入切片引用，编译器无法猜出返回值绑定在谁身上。",
        "在函数名后声明泛型生命周期参数 <'a>，把两个参数和返回值都标为 &'a str——意思是「返回切片的有效期不超过 x 与 y 的公共交集」。",
        "Excerpt::from_first_sentence 中用 text.split('.').next().unwrap_or(\"\").trim() 切出第一句，全程零拷贝且受 'a 保护绝不悬垂。"
      ],
      solutionNotes: [
        "longest 按 x.chars().count() >= y.chars().count() 比较字符数而非 .len() 字节数，因此 4 个汉字（12 字节）与 5 个英文字符（5 字节）比较时能得出正确的 5 > 4。",
        "Excerpt<'a> 内部只存了一枚 &'a str 胖指针，从长文档里摘录首句无需分配任何堆 String，且编译器保证文档销毁后无法继续使用 Excerpt。"
      ],
      think: {
        question: "既然编译期必须检查生命周期，为什么前 19 章写 fn first_word(s: &str) -> &str 时从来不用写 'a？",
        answer: "因为编译器内置了三条生命周期省略规则（Lifetime Elision）：只有一个输入引用参数，或者方法带有 &self / &mut self 时，返回引用的归属毫无歧义，编译器会自动帮你补上 'a。只有像 longest 这样存在多个输入引用、编译器无法判断返回值来自谁时，才要求显式标注。"
      },
      sources: [
        { title: "The Rust Book: 用生命周期确保引用有效", url: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html" },
        { title: "Rust Error Index: E0106 详解", url: "https://doc.rust-lang.org/error_codes/E0106.html" }
      ],
      tutorial: `### 生命周期 \`'a\` 到底在表达什么？

先记住最重要的一句话：**生命周期标注 \`'a\` 不会改变任何变量活多久，它只是给编译器看的「引用关系契约」。**

当函数接收两个引用并返回其中一个时，编译器不知道返回切片究竟借自 \`x\` 还是 \`y\`。写上 \`'a\` 就是在承诺：**返回值的存活范围不会超过 \`x\` 和 \`y\` 两者中较短的那一个**。

\`\`\`rust
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.chars().count() >= y.chars().count() { x } else { y }
}
\`\`\`

### 为什么平时很少写 \`'a\`？——三条生命周期省略规则

| 规则 | 编译器自动推导逻辑 | 示例 |
| --- | --- | --- |
| 规则 1 | 每个引用参数自动获得独立生命周期 | \`fn f(x: &str, y: &str)\` -> \`<'a, 'b>\` |
| 规则 2 | 若**只有 1 个输入生命周期**，自动赋给所有输出引用 | \`fn first_word(s: &str) -> &str\`（可省略！） |
| 规则 3 | 若是方法且有 \`&self\` / \`&mut self\`，\`self\` 生命周期赋给输出 | \`fn owner(&self) -> &str\`（可省略！） |

当 3 条规则跑完后，输出引用的生命周期仍然不确定（例如 \`longest\` 有 2 个输入引用且不是方法），编译器才会抛出 \`E0106\` 请你显式标注。

### 持有引用的结构体与 \`'static\` 真相

\`\`\`rust
struct Excerpt<'a> {
    part: &'a str, // 语义：Excerpt 实例绝不能活得比 part 指向的原始文本更久
}
\`\`\`

> [!TIP] 正确理解 \`'static\`
> \`&'static str\` 表示引用指向程序静态区（存活整个进程）；而在泛型约束 \`T: 'static\`（如线程闭包）里，它的意思是「\`T\` 不包含任何短命的局部借用」，拥有所有权的 \`String\`、\`i32\`、\`Vec<T>\` 都满足 \`'static\`！

> [!WARN] 绝不能返回局部变量的引用（\`E0515\`）
> 生命周期标注救不了悬垂引用：如果在函数内新建了 \`let s = String::from("hi");\` 并试图返回 \`&s\`，必须改为返回拥有所有权的 \`String\`。

### 实战挑战

这是一道 **Rustlings 修错挑战（\`E0106\`）**：先点「运行」观察生命周期缺失报错，再完成以下两项零拷贝练习：
1. \`longest<'a>(x: &'a str, y: &'a str) -> &'a str\`：按 Unicode **字符数**（\`chars().count()\`）返回更长的切片；长度相同时返回 \`x\`。
2. \`Excerpt<'a>\` 的关联方法 \`from_first_sentence(text: &'a str) -> Self\`：提取 \`text\` 中第一个英文句号 \`'.'\` 之前的内容（并 \`trim()\` 去掉首尾空白）存入 \`part\`；若没有句号则取整个 \`text.trim()\`。再实现 \`as_str(&self) -> &'a str\` 返回内部切片。`,
      starterCode: `// 修错挑战 (E0106)：为 longest 与 Excerpt 补全正确的生命周期标注 'a，并实现首句摘录
fn longest(x: &str, y: &str) -> &str { // ❌ E0106: 缺少生命周期参数 'a
    if x.chars().count() >= y.chars().count() {
        x
    } else {
        y
    }
}

#[derive(Debug, PartialEq)]
struct Excerpt<'a> {
    part: &'a str,
}

impl<'a> Excerpt<'a> {
    fn from_first_sentence(text: &'a str) -> Self {
        // TODO: 提取首个 '.' 之前的内容并 trim()
        Self { part: text }
    }

    fn as_str(&self) -> &'a str {
        self.part
    }
}

fn main() {
    println!("longest: {}", longest("你好世界", "rust!"));
    let ex = Excerpt::from_first_sentence("  Rust is fast. Memory safe too. ");
    println!("excerpt: {}", ex.as_str());
}
`,
      answerCode: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.chars().count() >= y.chars().count() {
        x
    } else {
        y
    }
}

#[derive(Debug, PartialEq)]
struct Excerpt<'a> {
    part: &'a str,
}

impl<'a> Excerpt<'a> {
    fn from_first_sentence(text: &'a str) -> Self {
        let head = text.split('.').next().unwrap_or("").trim();
        Self { part: head }
    }

    fn as_str(&self) -> &'a str {
        self.part
    }
}

fn main() {
    println!("longest: {}", longest("你好世界", "rust!"));
    let ex = Excerpt::from_first_sentence("  Rust is fast. Memory safe too. ");
    println!("excerpt: {}", ex.as_str());
}
`,
      testCases: [
        {
          id: "case_longest_chars",
          title: "按字符数比较中英文与相等优先 x",
          preview: 'longest("你好世界", "rust!") == "rust!" (4 vs 5 chars)',
          code: 'assert_eq!(longest("你好世界", "rust!"), "rust!");\nassert_eq!(longest("abc", "xyz"), "abc");\nassert_eq!(longest("rust", "go"), "rust");'
        },
        {
          id: "case_excerpt",
          title: "零拷贝首句摘录",
          preview: '"  Rust is fast. Safe." => "Rust is fast"',
          code: 'let doc = String::from("  Rust is fast. Memory safe too. ");\nlet ex = Excerpt::from_first_sentence(&doc);\nassert_eq!(ex.as_str(), "Rust is fast");\nlet single = Excerpt::from_first_sentence("  No dot here  ");\nassert_eq!(single.as_str(), "No dot here");'
        },
        {
          id: "case_excerpt_empty_and_leading_dot",
          title: "空文本与句号开头边界",
          preview: '".second" => "", "   " => ""',
          code: 'assert_eq!(Excerpt::from_first_sentence(".second").as_str(), "");\nassert_eq!(Excerpt::from_first_sentence("   ").as_str(), "");'
        }
      ]
    },

    // =========================================================================
    // 阶段 5 · 函数式、测试、智能指针与并发（21–25）
    // =========================================================================
    {
      id: 21,
      stage: 5,
      title: "闭包与捕获模式（Fn / FnMut / FnOnce）",
      difficulty: "进阶",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "理解闭包的本质：编译器为捕获的环境变量自动生成的匿名结构体",
        "精准区分 Fn、FnMut、FnOnce 三层 Trait 继承关系与最小权限捕获",
        "掌握返回闭包的写法 impl Fn(...) 与 move 关键字的真实语义"
      ],
      hint: "apply_twice 直接返回 f(f(x))；count_matching 遍历 items 统计 predicate(item) 为 true 的数量；make_adder 返回 move |n| n + delta。",
      hints: [
        "apply_twice 只需一行尾表达式 f(f(x))——正因为要求了 F: Fn，才能安全调用两次。",
        "count_matching 用循环（或 items.iter().filter(|item| predicate(item)).count()）统计满足条件的元素。",
        "make_adder 返回的闭包需要逃逸出当前函数作用域，必须加 move 把参数 delta 的所有权装进闭包结构体：move |n| n + delta。"
      ],
      solutionNotes: [
        "move |n| n + delta 虽然用 move 接管了 delta 的所有权，但闭包体内只是读取 delta 而未消费它，因此它依然实现了最通用的 Fn Trait，可以反复调用任意多次！",
        "在 main() 中把 &add5 传给 apply_twice 依然能编译，因为标准库为所有实现 Fn 的引用 &F 也自动实现了 Fn。"
      ],
      think: {
        question: "为什么普通函数 fn(i32) -> i32 能直接传给期望 F: Fn(i32) -> i32 的泛型参数，反过来捕获了变量的闭包却不能传给 fn(i32) -> i32？",
        answer: "普通函数不携带任何捕获环境，天然满足 Fn / FnMut / FnOnce 三个 Trait；而捕获了局部变量的闭包在底层是一个装有捕获字段的匿名结构体，大小不为零，无法退化成单枚裸函数指针。"
      },
      sources: [
        { title: "The Rust Book: 闭包捕获环境", url: "https://doc.rust-lang.org/book/ch13-01-closures.html" },
        { title: "Rust Reference: 闭包类型与 Trait", url: "https://doc.rust-lang.org/reference/types/closure.html" }
      ],
      tutorial: `### 闭包的本质与三种 \`Fn\` Trait 层次

Rust 的每个闭包在编译期都会变成一个独一无二的匿名结构体：它捕获了哪些外部变量，结构体里就有哪些字段。编译器按「最小权限原则」自动选择捕获方式（先尝试 \`&T\`，不行再 \`&mut T\`，最后才 Move），并按闭包**内部怎么使用捕获字段**决定实现哪几层 Trait（\`Fn ⊂ FnMut ⊂ FnOnce\`）：

| Trait | 内部使用方式 | 可调用次数 | 典型场景 |
| --- | --- | --- | --- |
| \`Fn\` | 只读访问捕获值（\`&self\`） | 任意多次（可并发调用） | 过滤谓词、映射变换、\`make_adder\` |
| \`FnMut\` | 修改捕获值（\`&mut self\`） | 任意多次（调用者需 \`mut\`） | 累加器、排序/遍历回调 |
| \`FnOnce\` | 消费掉捕获值（\`self\`） | **至少一次**（可能仅一次） | \`thread::spawn\`、一次性清理回调 |

\`\`\`rust
fn apply_twice<F>(x: i32, f: F) -> i32
where
    F: Fn(i32) -> i32,
{
    f(f(x))
}
\`\`\`

### 返回闭包：为什么必须写 \`impl Fn\` + \`move\`？

因为每个闭包都是匿名唯一类型，无法直接写出它的具体类型名，需要用 \`-> impl Fn(i32) -> i32\` 返回；同时，如果不写 \`move\`，闭包会默认借用局部变量 \`delta\`，函数返回后 \`delta\` 被销毁就会触发悬垂借用错误。

> [!TIP] 常见大误区：\`move\` 闭包 ≠ 只能调用一次的 \`FnOnce\`！
> \`move\` 只决定**外部变量如何进闭包**（移交所有权而非借用），不决定闭包能调几次。只要闭包体里不把 \`delta\` 消费掉，\`move |n| n + delta\` 依然实现完整的 \`Fn\`，可以无限次调用！

> [!WARN] 函数签名选 Trait 的黄金原则
> 写高阶函数接收闭包参数时，能用 \`FnOnce\` 就别强求 \`FnMut\`，能用 \`FnMut\` 就别强求 \`Fn\`；因为所有 \`Fn\` 都自动满足 \`FnMut\` 和 \`FnOnce\`，越宽松的约束兼容性越广。本题 \`apply_twice\` 需要调用两次且不改状态，因此选 \`Fn\`。

### 实战挑战

实现以下三个高阶函数：
1. \`apply_twice<F: Fn(i32) -> i32>(x: i32, f: F) -> i32\`：对 \`x\` 连续应用两次闭包 \`f\`。
2. \`count_matching<T, F: Fn(&T) -> bool>(items: &[T], predicate: F) -> usize\`：统计切片中使 \`predicate\` 返回 \`true\` 的元素个数。
3. \`make_adder(delta: i32) -> impl Fn(i32) -> i32\`：返回一个捕获 \`delta\` 的闭包（注意使用 \`move\`），输入 \`n\` 返回 \`n + delta\`。`,
      starterCode: `fn apply_twice<F: Fn(i32) -> i32>(x: i32, f: F) -> i32 {
    // TODO: 连续应用两次 f
    let _ = f;
    x
}

fn count_matching<T, F: Fn(&T) -> bool>(items: &[T], predicate: F) -> usize {
    // TODO: 统计满足 predicate 的元素数量
    let _ = (items, predicate);
    0
}

fn make_adder(delta: i32) -> impl Fn(i32) -> i32 {
    // TODO: 使用 move 闭包返回 |n| n + delta
    let _ = delta;
    move |n| n
}

fn main() {
    let add5 = make_adder(5);
    println!("twice={}, count={}", apply_twice(3, &add5), count_matching(&[1, 4, 7, 10], |&n| n > 5));
}
`,
      answerCode: `fn apply_twice<F: Fn(i32) -> i32>(x: i32, f: F) -> i32 {
    f(f(x))
}

fn count_matching<T, F: Fn(&T) -> bool>(items: &[T], predicate: F) -> usize {
    let mut count = 0;
    for item in items {
        if predicate(item) {
            count += 1;
        }
    }
    count
}

fn make_adder(delta: i32) -> impl Fn(i32) -> i32 {
    move |n| n + delta
}

fn main() {
    let add5 = make_adder(5);
    println!("twice={}, count={}", apply_twice(3, &add5), count_matching(&[1, 4, 7, 10], |&n| n > 5));
}
`,
      testCases: [
        {
          id: "case_apply_twice",
          title: "高阶函数连续应用闭包",
          preview: "apply_twice(3, |x| x * 2) == 12, make_adder(5) twice => 13",
          code: "assert_eq!(apply_twice(3, |x| x * 2), 12);\nlet add5 = make_adder(5);\nassert_eq!(add5(10), 15);\nassert_eq!(apply_twice(3, &add5), 13);"
        },
        {
          id: "case_count_matching",
          title: "泛型谓词过滤计数",
          preview: "count_matching(&[1,4,7,10], |&n| n > 5) == 2",
          code: 'assert_eq!(count_matching(&[1, 4, 7, 10], |&n| n > 5), 2);\nlet words = ["rust", "go", "forge", "c"];\nassert_eq!(count_matching(&words, |w| w.len() >= 4), 2);'
        },
        {
          id: "case_negative_delta_and_empty",
          title: "负增量闭包与空切片边界",
          preview: "make_adder(-4)(10) == 6, count_matching(&[], ...) == 0",
          code: "let sub4 = make_adder(-4);\nassert_eq!(apply_twice(10, sub4), 2);\nassert_eq!(count_matching::<i32, _>(&[], |&n| n > 0), 0);"
        }
      ]
    },
    {
      id: 22,
      stage: 5,
      title: "迭代器链与零成本抽象",
      difficulty: "进阶",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "分清三种迭代所有权模式：.iter()、.iter_mut() 与 .into_iter()",
        "理解惰性适配器（Lazy Adapters）与急切消费者（Consumers）的零分配融合机制",
        "熟练组合 filter_map、filter、map、sum 与 fold 构建声明式数据管线"
      ],
      hint: "sum_positive_squares 用 items.iter().filter_map(|s| s.trim().parse::<i64>().ok()).filter(|&n| n > 0).map(|n| n * n).sum()；group_lengths 用 .map(|w| w.chars().count()).filter(|&len| len > 0).fold(...)。",
      hints: [
        "filter_map 把「尝试解析 Result -> .ok() 转 Option」和「过滤 None」合二为一，一步甩掉所有非数字脏数据。",
        "注意 .filter(|&n| n > 0) 里的模式匹配 &n：因为 filter 闭包接收的是元素的引用 &i64，解构后直接写 n > 0 更顺手。",
        "group_lengths 先算出每个词的 Unicode 字符数 w.chars().count()，过滤掉长度 0（空串），再用 .fold(HashMap::new(), |mut acc, len| { ... acc }) 聚合计数。"
      ],
      solutionNotes: [
        "sum_positive_squares 整条 5 步管线在编译期会被融合成单一循环，全程零中间 Vec 分配，性能等同手写 C 循环。",
        "group_lengths 用 .chars().count() 而非 .len()，确保中文词 \"你好\" 正确计为 2 个字符而非 6 个字节。"
      ],
      think: {
        question: "一长串 .iter().filter_map(...).filter(...).map(...).sum() 会像某些动态语言那样每一步都分配一个中间数组吗？",
        answer: "完全不会！Rust 迭代器是惰性的（Lazy）：适配器本身只是一层零大小或极小的状态包装器，直到 .sum() / .collect() 驱动求值时，LLVM 会把整条链内联融合成一层紧致的机器码循环，零中间堆分配，且常能消除数组边界检查。"
      },
      sources: [
        { title: "The Rust Book: 用迭代器处理元素序列", url: "https://doc.rust-lang.org/book/ch13-02-iterators.html" },
        { title: "Rust std: Iterator 组合子大全", url: "https://doc.rust-lang.org/std/iter/trait.Iterator.html" }
      ],
      tutorial: `### 声明式、零中间分配的数据管线

在 Rust 里，把脏字符串切片清洗、过滤并聚合求和只需一条可读性极高的迭代器链：

\`\`\`rust
let total: i64 = items
    .iter()
    .filter_map(|s| s.trim().parse::<i64>().ok())
    .filter(|&n| n > 0)
    .map(|n| n * n)
    .sum();
\`\`\`

### 三种迭代入口：决定元素的所有权

| 方法 | 产出元素类型 | 对原集合的影响 |
| --- | --- | --- |
| \`.iter()\` | \`&T\`（只读借用） | 原集合完好保留 |
| \`.iter_mut()\` | \`&mut T\`（可变借用） | 可原地修改元素，原集合保留 |
| \`.into_iter()\` | \`T\`（夺走所有权） | 消费原集合，元素逐一移出 |

### 惰性适配器 vs 急切消费者

| 阶段 | 常用方法 | 特点 |
| --- | --- | --- |
| **惰性适配器**（不调用消费者前啥也不做） | \`map\`、\`filter\`、\`filter_map\`、\`flat_map\`、\`enumerate\`、\`zip\`、\`take\` | 逐个元素流式通过，**不生成中间集合** |
| **急切消费者**（真正拉动整条管线运行） | \`sum\`、\`collect\`、\`fold\`、\`count\`、\`any\` / \`all\`、\`find\` | 消耗迭代器产出最终结果 |

> [!WARN] 为什么单独写 \`items.iter().map(|x| x + 1);\` 会收到编译器警告？
> 迭代器带有 \`#[must_use]\` 属性：只搭管线不接消费者（如 \`.collect()\`、\`.sum()\` 或 \`for\` 循环），管线压根不会执行！

> [!TIP] \`filter_map\` 是脏数据清洗利器
> 凡是遇到「先 \`parse()\` / 查表（可能失败），失败就跳过，成功再保留」的场景，一律优先用 \`.filter_map(|s| s.trim().parse::<i64>().ok())\`，一行顶三行。

### 实战挑战

用迭代器实现下面两个函数：
1. \`sum_positive_squares(items: &[&str]) -> i64\`：尝试把每项（去除两端空白）解析为 \`i64\`，忽略无法解析或 \`<= 0\` 的项，返回所有正整数的**平方和**。
2. \`group_lengths(words: &[&str]) -> HashMap<usize, usize>\`：按字符串字符长度（\`w.chars().count()\`）分组，统计每种长度的单词各出现多少次（忽略空字符串）。`,
      starterCode: `use std::collections::HashMap;

fn sum_positive_squares(items: &[&str]) -> i64 {
    // TODO: 用 filter_map / filter / map / sum 计算合法正整数的平方和
    let _ = items;
    0
}

fn group_lengths(words: &[&str]) -> HashMap<usize, usize> {
    // TODO: 统计各非空词的字符长度分布
    let _ = words;
    HashMap::new()
}

fn main() {
    println!("sum={}", sum_positive_squares(&["3", "-2", "bad", " 4 "]));
    println!("groups={:?}", group_lengths(&["rust", "go", "safe", "你好"]));
}
`,
      answerCode: `use std::collections::HashMap;

fn sum_positive_squares(items: &[&str]) -> i64 {
    items
        .iter()
        .filter_map(|s| s.trim().parse::<i64>().ok())
        .filter(|&n| n > 0)
        .map(|n| n * n)
        .sum()
}

fn group_lengths(words: &[&str]) -> HashMap<usize, usize> {
    words
        .iter()
        .map(|w| w.chars().count())
        .filter(|&len| len > 0)
        .fold(HashMap::new(), |mut acc, len| {
            *acc.entry(len).or_insert(0) += 1;
            acc
        })
}

fn main() {
    println!("sum={}", sum_positive_squares(&["3", "-2", "bad", " 4 "]));
    println!("groups={:?}", group_lengths(&["rust", "go", "safe", "你好"]));
}
`,
      testCases: [
        {
          id: "case_squares",
          title: "清洗脏数据并求正数平方和",
          preview: '["3", "-2", "bad", " 4 ", "0"] => 9 + 16 = 25',
          code: 'assert_eq!(sum_positive_squares(&["3", "-2", "bad", " 4 ", "0"]), 25);\nassert_eq!(sum_positive_squares(&["-5", "x"]), 0);'
        },
        {
          id: "case_squares_empty_and_large",
          title: "空切片与大数平方防溢出",
          preview: '[] => 0, ["100000"] => 10_000_000_000',
          code: 'assert_eq!(sum_positive_squares(&[]), 0);\nassert_eq!(sum_positive_squares(&["100000"]), 10_000_000_000_i64);'
        },
        {
          id: "case_group_lengths",
          title: "中英文与 Emoji 字符长度分组计数",
          preview: '["rust", "go", "safe", "你好", "🦀", ""] => {4: 2, 2: 2, 1: 1}',
          code: 'let m = group_lengths(&["rust", "go", "safe", "你好", "🦀", ""]);\nassert_eq!(m.get(&4), Some(&2));\nassert_eq!(m.get(&2), Some(&2));\nassert_eq!(m.get(&1), Some(&1));\nassert_eq!(m.len(), 3);'
        }
      ]
    },
    {
      id: 23,
      stage: 5,
      title: "Newtype 封装、TryFrom 与 Display",
      difficulty: "进阶",
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "践行「Parse, don't validate」工程哲学，用零成本 Newtype 守住类型不变量",
        "理清 From/Into、TryFrom/TryInto 与 FromStr 三个标准库转换 Trait 的分工",
        "实现 std::fmt::Display 自动解锁 .to_string() 与 println!(\"{email}\")"
      ],
      hint: "在 TryFrom<&str>（或先实现 FromStr 再委托 TryFrom）中：先 trim() 检查内部无空白，split_once('@') 确保 local 非空且 domain 不再含 '@'，再检查 domain 含 '.' 且首尾不是 '.'，最后转小写。",
      hints: [
        "校验顺序：先 let trimmed = value.trim();，用 trimmed.chars().any(char::is_whitespace) 拦截中间空格并返回 HasWhitespace。",
        "用 let (local, domain) = trimmed.split_once('@').ok_or(EmailError::InvalidFormat)?; 拆分；若 local.is_empty() || domain.contains('@') 返回 InvalidFormat。",
        "最后检查 !domain.contains('.') || domain.starts_with('.') || domain.ends_with('.') 返回 InvalidDomain；Email::domain(&self) 则用 self.0.split_once('@').map(|(_, d)| d).unwrap_or(\"\")。"
      ],
      solutionNotes: [
        "参考实现同时实现了 std::str::FromStr 并让 TryFrom<&str> 直接委托 value.parse()——既解锁了 \"a@b.com\".parse::<Email>()，又消除 Clippy 的 try_from_instead_of_from_str 建议！",
        "Newtype struct Email(String) 在运行期与裸 String 拥有完全相同的内存布局，零额外开销，却在编译期把合法邮箱与任意字符串彻底隔离。"
      ],
      think: {
        question: "为什么很多高可靠 Rust 项目会专门定义 struct Email(String)，而不直接到处传 String？",
        answer: "这叫「Parse, don't validate（解析成强类型，而非到处重复校验）」。如果所有函数都收 String，你不得不在十个接口里反复检查邮箱格式；一旦入口通过 TryFrom 解析为私有字段的 Email，类型系统就担保它永远合法，下游放心直接用即可。"
      },
      sources: [
        { title: "Rust by Example: TryFrom 与 TryInto", url: "https://doc.rust-lang.org/rust-by-example/conversion/try_from_try_into.html" },
        { title: "Rust std: std::fmt::Display 文档", url: "https://doc.rust-lang.org/std/fmt/trait.Display.html" }
      ],
      tutorial: `### 用类型系统守住业务不变量（Newtype 模式）

把原始 \`String\` 包进单字段元组结构体 \`struct Email(String)\`，隐藏内部字段、只开放带校验的转换入口，就能在**编译期**彻底杜绝非法邮箱流进业务逻辑：

\`\`\`rust
use std::fmt;

#[derive(Debug, PartialEq)]
struct Email(String); // 零运行时开销的 Newtype

impl fmt::Display for Email {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}
\`\`\`

### 三大标准库转换 Trait 选型表

| Trait | 语义 | 自动解锁的配套能力 |
| --- | --- | --- |
| \`From<T>\` | **永不失败**的值转换（如 \`u16 -> u32\`） | 自动免费获得 \`Into<U>\` |
| \`TryFrom<T>\` | **可能失败**的值转换，返回 \`Result<Self, Error>\` | 自动免费获得 \`TryInto<U>\` |
| \`FromStr\` | 从 \`&str\` 解析出领域类型 | 自动免费解锁 \`s.parse::<Email>()\` |

> [!TIP] Clippy 精锻小秘诀：\`FromStr\` + \`TryFrom<&str>\` 黄金组合
> 当你为类型实现 \`TryFrom<&str>\` 时，Clippy 常会建议优先实现 \`std::str::FromStr\`，然后在 \`TryFrom<&str>\` 里一行调用 \`value.parse()\`——这样调用方无论写 \`Email::try_from(s)\` 还是 \`s.parse::<Email>()\` 都能用，且直接拿到零警告「精锻」徽章！

> [!WARN] \`Display\` 与 \`Debug\` 的分工
> \`Debug\`（\`{:?}\`）面向开发者排错，通常用 \`#[derive(Debug)]\` 自动生成；\`Display\`（\`{}\`）面向最终用户与协议输出，必须手动实现，并且会自动为类型附赠 \`.to_string()\` 方法。

### 实战挑战

为 \`struct Email(String)\` 实现：
1. \`TryFrom<&str>\`（\`type Error = EmailError;\`）：
   - 先去除首尾空白；若内部包含任意空白字符，返回 \`Err(EmailError::HasWhitespace)\`。
   - 必须恰好包含一个 \`'@'\`（拆出 \`local\` 与 \`domain\` 后检查 \`!domain.contains('@')\`），且 \`local\` 非空；否则返回 \`Err(EmailError::InvalidFormat)\`。
   - \`domain\` 必须包含 \`'.'\`，且不能以 \`'.'\` 开头或结尾；否则返回 \`Err(EmailError::InvalidDomain)\`。
   - 合法时统一转小写存入 \`Ok(Email(...))\`。
2. \`fmt::Display\`：原样输出内部标准化后的邮箱字符串。
3. \`Email::domain(&self) -> &str\`：返回 \`'@'\` 后的域名切片。`,
      starterCode: `use std::fmt;

#[derive(Debug, PartialEq)]
enum EmailError {
    HasWhitespace,
    InvalidFormat,
    InvalidDomain,
}

#[derive(Debug, PartialEq)]
struct Email(String);

impl Email {
    fn domain(&self) -> &str {
        // TODO: 返回 '@' 之后的域名切片
        ""
    }
}

impl TryFrom<&str> for Email {
    type Error = EmailError;

    fn try_from(value: &str) -> Result<Self, Self::Error> {
        // TODO: 校验空白、唯一 '@'、非空本地部分及合法域名，规范化为小写
        let _ = value;
        Err(EmailError::InvalidFormat)
    }
}

impl fmt::Display for Email {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}

fn main() {
    match Email::try_from("  Ada@Rust.Org ") {
        Ok(e) => println!("email={e}, domain={}", e.domain()),
        Err(err) => println!("待实现: {err:?}"),
    }
}
`,
      answerCode: `use std::fmt;
use std::str::FromStr;

#[derive(Debug, PartialEq)]
enum EmailError {
    HasWhitespace,
    InvalidFormat,
    InvalidDomain,
}

#[derive(Debug, PartialEq)]
struct Email(String);

impl Email {
    fn domain(&self) -> &str {
        self.0.split_once('@').map(|(_, d)| d).unwrap_or("")
    }
}

impl FromStr for Email {
    type Err = EmailError;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let trimmed = value.trim();
        if trimmed.chars().any(char::is_whitespace) {
            return Err(EmailError::HasWhitespace);
        }
        let (local, domain) = trimmed.split_once('@').ok_or(EmailError::InvalidFormat)?;
        if local.is_empty() || domain.contains('@') {
            return Err(EmailError::InvalidFormat);
        }
        if !domain.contains('.') || domain.starts_with('.') || domain.ends_with('.') {
            return Err(EmailError::InvalidDomain);
        }
        Ok(Self(trimmed.to_lowercase()))
    }
}

impl TryFrom<&str> for Email {
    type Error = EmailError;

    fn try_from(value: &str) -> Result<Self, Self::Error> {
        value.parse()
    }
}

impl fmt::Display for Email {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}

fn main() {
    match Email::try_from("  Ada@Rust.Org ") {
        Ok(e) => println!("email={e}, domain={}", e.domain()),
        Err(err) => println!("待实现: {err:?}"),
    }
}
`,
      testCases: [
        {
          id: "case_valid_email",
          title: "合法邮箱规范化与 Display 输出",
          preview: 'Email::try_from("  Ada@Rust.Org ") => "ada@rust.org", domain=="rust.org"',
          code: 'let e = Email::try_from("  Ada@Rust.Org ").unwrap();\nassert_eq!(e.to_string(), "ada@rust.org");\nassert_eq!(e.domain(), "rust.org");'
        },
        {
          id: "case_invalid_emails",
          title: "三类错误分支精准拦截",
          preview: "HasWhitespace / InvalidFormat / InvalidDomain",
          code: 'assert_eq!(Email::try_from("a b@c.com"), Err(EmailError::HasWhitespace));\nassert_eq!(Email::try_from("no-at.com"), Err(EmailError::InvalidFormat));\nassert_eq!(Email::try_from("@rust.org"), Err(EmailError::InvalidFormat));\nassert_eq!(Email::try_from("a@b@c.com"), Err(EmailError::InvalidFormat));\nassert_eq!(Email::try_from("a@localhost"), Err(EmailError::InvalidDomain));\nassert_eq!(Email::try_from("a@.rust.org"), Err(EmailError::InvalidDomain));'
        },
        {
          id: "case_subdomain_and_trailing_dot",
          title: "多级子域名与尾随点号边界",
          preview: '"dev@mail.rust.org" 合法；"a@rust.org." 与 "" 非法',
          code: 'let sub = Email::try_from("dev@mail.rust.org").unwrap();\nassert_eq!(sub.domain(), "mail.rust.org");\nassert_eq!(Email::try_from("a@rust.org."), Err(EmailError::InvalidDomain));\nassert_eq!(Email::try_from("   "), Err(EmailError::InvalidFormat));'
        }
      ]
    },
    {
      id: 24,
      stage: 5,
      title: "智能指针：Box、Rc 与 RefCell",
      difficulty: "进阶",
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "用 Box<T> 为递归数据结构在栈上提供固定指针宽度（打破 E0072 无限大小）",
        "理解 Rc<T> 引用计数共享与 RefCell<T> 运行期内部可变性的黄金组合 Rc<RefCell<T>>",
        "清楚 RefCell 运行期借用冲突 panic 风险及 Weak<T> 破除循环引用的思路"
      ],
      hint: "IntList::from_slice 反向遍历 nums.iter().rev()，从 Self::Nil 开始不断包一层 Self::Cons(n, Box::new(head))；AuditLog::record 调用 self.items.borrow_mut().push(...)。",
      hints: [
        "为什么 from_slice 要反向遍历？因为单链表只能从头部挂接新节点（头插法），倒序遍历 &[10, 20, 30] 才能拼出 10 -> 20 -> 30 -> Nil 的正确顺序！",
        "len 和 sum 用 match self { Self::Nil => 0, Self::Cons(v, next) => ... } 递归计算（Box 实现了 Deref，可直接调用 next.len()）。",
        "AuditLog 的 record(&self) 通过 self.items.borrow_mut().push(msg.to_string()) 实现在不可变借用下修改内部列表；snapshot(&self) 用 self.items.borrow().clone() 返回副本。"
      ],
      solutionNotes: [
        "nums.iter().rev() 头插法构造单链表只需 O(n) 时间且代码只有 5 行，同时严格保持原始顺序（通过直接对比 IntList::Cons 结构断言即可验证顺序！）。",
        "Rc<AuditLog> 允许多个句柄共享同一个记录器，而内部的 RefCell 让每个句柄都能通过不可变 &self 调用 record() 写入共享日志。"
      ],
      think: {
        question: "为什么递归枚举 enum IntList { Cons(i32, IntList), Nil } 直接写会报 E0072 编译失败，套上 Box<IntList> 就可以了？",
        answer: "Rust 必须在编译期算出每个类型的精确字节大小来分配栈帧。直接自嵌套会导致 size(IntList) = 4 + size(IntList) 无限递归（E0072）；而 Box<IntList> 在栈上只占一枚固定 8 字节堆指针，编译器立刻就能算出枚举的固定大小。"
      },
      sources: [
        { title: "The Rust Book: 智能指针 Box / Rc / RefCell", url: "https://doc.rust-lang.org/book/ch15-00-smart-pointers.html" },
        { title: "Rust std: std::cell::RefCell 文档", url: "https://doc.rust-lang.org/std/cell/struct.RefCell.html" }
      ],
      tutorial: `### 何时需要三大智能指针？

Rust 默认的单一所有权覆盖 90% 的代码；但遇到**递归结构**、**图/树多处共享**或**对外不可变、内部需缓存/记日志**时，就需要标准库三大智能指针登场：

| 智能指针 | 所有权模式 | 借用检查时机 | 典型用途 |
| --- | --- | --- | --- |
| \`Box<T>\` | 唯一所有者（堆上） | 编译期 | 递归类型（链表/AST 树）、大对象移至堆上、\`Box<dyn Trait>\` |
| \`Rc<T>\` | 单线程多所有者（引用计数） | 编译期（仅只读） | 图节点、共享只读配置（\`Rc::clone(&x)\` 仅计数 +1） |
| \`RefCell<T>\` | 唯一所有者（内部可变性） | **运行期** | 在 \`&self\` 下修改内部状态（如审计日志、Mock、缓存） |

\`\`\`rust
use std::cell::RefCell;

struct Logger {
    entries: RefCell<Vec<String>>,
}
impl Logger {
    fn record(&self, msg: &str) {
        // 对外保持 &self，内部在运行期检查并获取独占可变借用
        self.entries.borrow_mut().push(msg.to_string());
    }
}
\`\`\`

> [!WARN] \`RefCell\` 并没有取消借用规则——只是推迟到运行期！
> 如果在同一作用域内同时握着两把 \`borrow_mut()\`（或者握着 \`borrow()\` 还没释放又调用 \`borrow_mut()\`），程序会在运行期立刻 \`panic\`（\`already borrowed\`）。因此尽量让 \`borrow_mut()\` 的守卫变量**用完立刻离开作用域**。

> [!TIP] 组合技与防泄漏意识
> - 单线程下「既要多方共享、又要能修改」：用 \`Rc<RefCell<T>>\`（或把 \`RefCell\` 藏在结构体内部再用 \`Rc\` 共享）。
> - 如果构建双向链表或父子节点图，反向指针应使用 \`Weak<T>\`（弱引用），避免 \`Rc\` 循环引用造成内存无法释放。

### 实战挑战

完成以下两个智能指针组件：
1. 递归链表 \`enum IntList { Cons(i32, Box<IntList>), Nil }\`：
   - \`IntList::from_slice(nums: &[i32]) -> Self\`：按原顺序构造链表（\`&[1, 2]\` 对应 \`Cons(1, Box::new(Cons(2, Box::new(Nil))))\`）。
   - \`len(&self) -> usize\` 与 \`sum(&self) -> i32\`：返回节点数与元素总和。
2. 内部可变记录器 \`struct AuditLog { items: RefCell<Vec<String>> }\`：
   - \`new() -> Self\`
   - \`record(&self, msg: &str)\`（注意签名是不可变 \`&self\`！）追加日志。
   - \`snapshot(&self) -> Vec<String>\`：克隆返回当前全部日志。`,
      starterCode: `use std::cell::RefCell;

#[derive(Debug, PartialEq)]
enum IntList {
    Cons(i32, Box<IntList>),
    Nil,
}

impl IntList {
    fn from_slice(nums: &[i32]) -> Self {
        // TODO: 构造顺序与 nums 一致的链表
        let _ = nums;
        Self::Nil
    }

    fn len(&self) -> usize {
        // TODO: 返回节点个数
        0
    }

    fn sum(&self) -> i32 {
        // TODO: 返回所有节点之和
        0
    }
}

struct AuditLog {
    items: RefCell<Vec<String>>,
}

impl AuditLog {
    fn new() -> Self {
        Self { items: RefCell::new(Vec::new()) }
    }

    fn record(&self, msg: &str) {
        // TODO: 通过 RefCell::borrow_mut() 在 &self 下记录日志
        let _ = msg;
    }

    fn snapshot(&self) -> Vec<String> {
        // TODO: 返回当前日志副本
        Vec::new()
    }
}

fn main() {
    let list = IntList::from_slice(&[10, 20, 30]);
    println!("len={}, sum={}", list.len(), list.sum());
    let log = AuditLog::new();
    log.record("start");
    println!("{:?}", log.snapshot());
}
`,
      answerCode: `use std::cell::RefCell;

#[derive(Debug, PartialEq)]
enum IntList {
    Cons(i32, Box<IntList>),
    Nil,
}

impl IntList {
    fn from_slice(nums: &[i32]) -> Self {
        let mut head = Self::Nil;
        for &n in nums.iter().rev() {
            head = Self::Cons(n, Box::new(head));
        }
        head
    }

    fn len(&self) -> usize {
        match self {
            Self::Nil => 0,
            Self::Cons(_, next) => 1 + next.len(),
        }
    }

    fn sum(&self) -> i32 {
        match self {
            Self::Nil => 0,
            Self::Cons(v, next) => v + next.sum(),
        }
    }
}

struct AuditLog {
    items: RefCell<Vec<String>>,
}

impl AuditLog {
    fn new() -> Self {
        Self { items: RefCell::new(Vec::new()) }
    }

    fn record(&self, msg: &str) {
        self.items.borrow_mut().push(msg.to_string());
    }

    fn snapshot(&self) -> Vec<String> {
        self.items.borrow().clone()
    }
}

fn main() {
    let list = IntList::from_slice(&[10, 20, 30]);
    println!("len={}, sum={}", list.len(), list.sum());
    let log = AuditLog::new();
    log.record("start");
    println!("{:?}", log.snapshot());
}
`,
      testCases: [
        {
          id: "case_intlist",
          title: "Box 递归链表构造、长度与求和",
          preview: "from_slice(&[10,20,30]) => len=3, sum=60",
          code: "let list = IntList::from_slice(&[10, 20, 30]);\nassert_eq!(list.len(), 3);\nassert_eq!(list.sum(), 60);\nassert_eq!(IntList::from_slice(&[]).len(), 0);\nassert_eq!(IntList::from_slice(&[]).sum(), 0);"
        },
        {
          id: "case_intlist_order",
          title: "严格保持切片节点顺序",
          preview: "from_slice(&[1, 2]) == Cons(1, Box::new(Cons(2, Box::new(Nil))))",
          code: "assert_eq!(IntList::from_slice(&[1, 2]), IntList::Cons(1, Box::new(IntList::Cons(2, Box::new(IntList::Nil)))));"
        },
        {
          id: "case_audit_refcell",
          title: "RefCell 内部可变性 + Rc 共享",
          preview: "经 Rc::clone 共享同一 AuditLog，两侧 record 均写入同一列表",
          code: 'use std::rc::Rc;\nlet a = Rc::new(AuditLog::new());\nlet b = Rc::clone(&a);\na.record("init");\nb.record("done");\nassert_eq!(a.snapshot(), vec!["init", "done"]);'
        }
      ]
    },
    {
      id: 25,
      stage: 5,
      title: "无畏并发：thread、mpsc 与 Arc<Mutex<T>>",
      difficulty: "进阶",
      challengeType: "fix",
      expectedStarterError: "E0373",
      estimatedMinutes: 17,
      verifyMode: "test",
      goals: [
        "修复 E0373：理解为什么 thread::spawn 要求 move 闭包接管局部变量所有权",
        "熟练运用 mpsc 消息通道（tx.clone() + drop(tx)）与 Arc<Mutex<T>> 共享状态",
        "理解 Send / Sync 标记 Trait 如何在编译期彻底杜绝多线程数据竞争"
      ],
      hint: "parallel_sum 在 thread::spawn(move || { ... }) 加上 move；shared_counter 创建 Arc::new(Mutex::new(0usize))，每线程 Arc::clone(&counter) 后在锁守卫上 *guard += 1，最后 join 全部句柄并读出总数。",
      hints: [
        "先点「运行」看 E0373 报错：子线程可能比当前循环迭代活得更久，因此必须用 thread::spawn(move || { ... }) 把 chunk 和 sender 的所有权移进线程。",
        "shared_counter 中先 let counter = Arc::new(Mutex::new(0usize));，每次循环前 let shared = Arc::clone(&counter);，再 move 进子线程。",
        "在子线程内调用 let mut guard = shared.lock().unwrap(); *guard += 1;（MutexGuard 离开每次内层循环作用域时会自动解锁！），主线程 join 全部句柄后加锁读出 *guard。"
      ],
      solutionNotes: [
        "MutexGuard 遵循 RAII 原则：一旦离开大括号作用域就会自动调用 Drop 释放锁，即使线程中途 panic 也不会忘记解锁。",
        "最后读出最终计数写作 let guard = counter.lock().unwrap(); *guard（避免 let_and_return 警告），保证代码直接零警告通过 Clippy。"
      ],
      think: {
        question: "为什么不能把 Rc<RefCell<T>> 放进 thread::spawn，而必须换成 Arc<Mutex<T>>？",
        answer: "Rc 的引用计数是普通非原子加减，多线程同时克隆会导致计数错乱甚至提前释放；RefCell 的借用标记也不是线程安全的。Rust 编译器通过标记 Trait（Rc 未实现 Send，RefCell 未实现 Sync）在编译期直接拒绝错误用法，强制你选用原子计数的 Arc 和互斥锁 Mutex。"
      },
      sources: [
        { title: "The Rust Book: 无畏并发", url: "https://doc.rust-lang.org/book/ch16-00-concurrency.html" },
        { title: "The Rust Book: Send 与 Sync 并发标记", url: "https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html" }
      ],
      tutorial: `### 编译期守护的「无畏并发」

Rust 用同一套所有权 + 类型系统把多线程数据竞争扼杀在编译期。单线程工具与多线程工具形成清晰的一一对应：

| 场景 | 单线程版本 | 多线程线程安全版本 | 底层保障 |
| --- | --- | --- | --- |
| 多所有者共享 | \`Rc<T>\` | \`Arc<T>\`（Atomic Reference Counted） | 原子引用计数，实现 \`Send + Sync\` |
| 内部可变修改 | \`RefCell<T>\` | \`Mutex<T>\` / \`RwLock<T>\` | 互斥锁 + RAII \`MutexGuard\` 自动解锁 |
| 线程间传结果 | — | \`std::sync::mpsc::channel()\` | 多生产者单消费者消息通道 |

### 认识 \`Send\` 与 \`Sync\`（编译器自动推导）

- **\`Send\`**：值的所有权可以安全地**移动**到另一个线程（绝大多数类型都是 \`Send\`，\`Rc\` 不是）。
- **\`Sync\`**：不可变引用 \`&T\` 可以安全地被多个线程**同时共享**（\`Mutex<T>\` 是 \`Sync\`，\`RefCell<T>\` 不是）。

\`\`\`rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
let tx1 = tx.clone();
thread::spawn(move || { // move 接管 tx1 所有权，避免 E0373
    tx1.send(42).unwrap();
});
drop(tx); // 销毁主线程原始发送端，让 rx 知道不会再有新消息
let total: i32 = rx.into_iter().sum();
\`\`\`

> [!WARN] 别忘了 \`drop(tx)\`——\`mpsc\` 通道经典死锁陷阱！
> \`for val in rx\` 会一直等待直到**所有** \`Sender\` 全部销毁。如果不手动 \`drop(tx)\`，主线程自己握着原始发送端不放，就会永远卡死等待自己发消息！

> [!TIP] 缩小锁粒度：不要抱着 \`MutexGuard\` 做耗时计算
> \`Mutex::lock()\` 返回的守卫对象会在离开作用域时自动解锁。把 \`let mut guard = shared.lock().unwrap(); *guard += 1;\` 放在最内层代码块中，锁用完即放，并发吞吐更高。

### 实战挑战

这是一道 **Rustlings 修错挑战（\`E0373\`）**：先点「运行」观察跨线程闭包借用报错，再修复 \`parallel_sum\` 并实现 \`shared_counter\`：
1. \`parallel_sum(chunks: Vec<Vec<i32>>) -> i64\`：为每个分块启动工作线程并行求和，使用 \`mpsc::channel\` 安全汇总所有元素的 \`i64\` 总和。
2. \`shared_counter(threads: usize, increments_per_thread: usize) -> usize\`：使用 \`Arc<Mutex<usize>>\` 启动 \`threads\` 个线程，每个线程对共享计数器加 1 共 \`increments_per_thread\` 次，等待全部线程结束后返回最终计数。`,
      starterCode: `// 修错挑战 (E0373)：线程闭包必须用 move 接管所有权，且别忘了 drop(tx) 与 Arc<Mutex>
use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<i32>>) -> i64 {
    let (tx, rx) = mpsc::channel();
    let mut handles = Vec::new();
    for chunk in chunks {
        let sender = tx.clone();
        handles.push(thread::spawn(|| { // ❌ E0373: 缺少 move，子线程不能借用局部变量
            let subtotal: i64 = chunk.into_iter().map(i64::from).sum();
            let _ = sender.send(subtotal);
        }));
    }
    drop(tx);
    let total: i64 = rx.into_iter().sum();
    for h in handles {
        h.join().unwrap();
    }
    total
}

fn shared_counter(threads: usize, increments_per_thread: usize) -> usize {
    // TODO: 用 Arc<Mutex<usize>> 启动 threads 个线程各递增 increments_per_thread 次
    let _ = (threads, increments_per_thread, Arc::new(Mutex::new(0usize)));
    0
}

fn main() {
    let total = parallel_sum(vec![vec![1, 2, 3], vec![10, 20]]);
    let count = shared_counter(4, 250);
    println!("total={total}, count={count}");
}
`,
      answerCode: `use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<i32>>) -> i64 {
    let (tx, rx) = mpsc::channel();
    let mut handles = Vec::with_capacity(chunks.len());

    for chunk in chunks {
        let sender = tx.clone();
        handles.push(thread::spawn(move || {
            let subtotal: i64 = chunk.into_iter().map(i64::from).sum();
            let _ = sender.send(subtotal);
        }));
    }
    drop(tx);

    let total: i64 = rx.into_iter().sum();
    for handle in handles {
        handle.join().unwrap();
    }
    total
}

fn shared_counter(threads: usize, increments_per_thread: usize) -> usize {
    let counter = Arc::new(Mutex::new(0usize));
    let mut handles = Vec::with_capacity(threads);

    for _ in 0..threads {
        let shared = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            for _ in 0..increments_per_thread {
                let mut guard = shared.lock().unwrap();
                *guard += 1;
            }
        }));
    }

    for handle in handles {
        handle.join().unwrap();
    }
    let guard = counter.lock().unwrap();
    *guard
}

fn main() {
    let total = parallel_sum(vec![vec![1, 2, 3], vec![10, 20]]);
    let count = shared_counter(4, 250);
    println!("total={total}, count={count}");
}
`,
      testCases: [
        {
          id: "case_parallel_sum",
          title: "多线程分块并行求和",
          preview: "[[1,2,3], [10,20], [-5,5]] => 36; 空分块 => 0",
          code: "assert_eq!(parallel_sum(vec![vec![1, 2, 3], vec![10, 20], vec![-5, 5]]), 36);\nassert_eq!(parallel_sum(vec![]), 0);"
        },
        {
          id: "case_parallel_sum_i64_no_overflow",
          title: "大整数分块提升 i64 防溢出与空子块",
          preview: "含空子块与接近 i32::MAX 的分块仍精确求和",
          code: "assert_eq!(parallel_sum(vec![vec![], vec![i32::MAX], vec![i32::MAX]]), 2 * i64::from(i32::MAX));"
        },
        {
          id: "case_shared_counter",
          title: "Arc<Mutex<usize>> 多线程精确累加",
          preview: "shared_counter(4, 250) == 1000, (0, 100) == 0",
          code: "assert_eq!(shared_counter(4, 250), 1000);\nassert_eq!(shared_counter(0, 100), 0);\nassert_eq!(shared_counter(3, 0), 0);"
        }
      ]
    },

    // =========================================================================
    // 阶段 6 · 工程进阶与结课实战（26–28）
    // =========================================================================
    {
      id: 26,
      stage: 6,
      title: "自定义 Iterator Trait 与惰性序列",
      difficulty: "实战",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "为自定义结构体实现标准库 Iterator Trait（关联类型 type Item 与唯一必需方法 next）",
        "理解关联类型（type Item）与泛型参数（Iterator<T>）的设计取舍",
        "严密守护 step == 0 死循环与接近 u32::MAX 时的整数溢出边界"
      ],
      hint: "在 next(&mut self) 中先检查 self.step == 0 || self.current >= self.end 返回 None；否则暂存 value = self.current，用 saturating_add(self.step) 安全推进并返回 Some(value)。",
      hints: [
        "先写终止守卫：if self.step == 0 || self.current >= self.end { return None; }——既处理空区间，又彻底杜绝 step == 0 导致无限产出。",
        "先保存当前要产出的值 let value = self.current;，再推进状态。",
        "状态推进切忌直接写 self.current += self.step（当 current 接近 u32::MAX 会溢出 panic！），改用 self.current = self.current.saturating_add(self.step);，饱和停在 u32::MAX 后下一次调用自然 >= end 结束。"
      ],
      solutionNotes: [
        "saturating_add 把边界推进和终止判定完美统一：对于 StepRange::new(u32::MAX - 2, u32::MAX, 5)，第一次产出 u32::MAX - 2 并把 current 饱和推到 u32::MAX，第二次调用立即触发 current >= end 优雅收尾。",
        "一旦实现了 fn next，StepRange 立刻就能放进 for 循环，并免费获得 filter / map / zip / sum / take 等 70+ 个标准库适配器。"
      ],
      think: {
        question: "为什么标准库把元素类型设计为关联类型 type Item（impl Iterator for StepRange），而不是泛型 trait Iterator<T>？",
        answer: "每个迭代器类型自然只产出一种元素类型。如果用泛型 Iterator<T>，一个类型就能同时实现 Iterator<u32> 和 Iterator<String>，导致每次调 .next() 都要写冗长的类型标注；关联类型保证了每个类型至多实现一次 Iterator，调用极其简洁。"
      },
      sources: [
        { title: "Rust std: trait Iterator 官方文档", url: "https://doc.rust-lang.org/std/iter/trait.Iterator.html" },
        { title: "The Rust Book: 关联类型与高级 Trait", url: "https://doc.rust-lang.org/book/ch19-03-advanced-traits.html" }
      ],
      tutorial: `### 实现一个方法，解锁整个标准库迭代器生态

标准库里的 \`Iterator\` Trait 共有 70 多个实用方法，但**唯一需要你手写的只有 \`type Item\` 和 \`fn next(&mut self) -> Option<Self::Item>\`**——其余几十个组合子全部自带默认实现！

\`\`\`rust
struct Countdown {
    current: u32,
}

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<Self::Item> {
        if self.current == 0 {
            return None; // 迭代终止信号
        }
        let val = self.current;
        self.current -= 1;
        Some(val)
    }
}
\`\`\`

### 写自定义迭代器的三条工程防线

| 潜在隐患 | 防护措施 | 反例后果 |
| --- | --- | --- |
| 步长为 \`0\`（\`step == 0\`） | 入口直接 \`if self.step == 0 { return None; }\` | \`.collect()\` 无限循环直到内存耗尽 |
| 接近类型上限（\`u32::MAX\`） | 用 \`.saturating_add(self.step)\` 推进游标 | Debug 模式溢出 panic，Release 模式回绕死循环 |
| 游标与返回顺序写反 | **先记录 \`value = self.current\`，再推进游标** | 漏掉首元素 \`start\` 或多吐出越界的 \`end\` |

> [!TIP] 惰性序列的威力
> 哪怕你写 \`StepRange::new(0, 1_000_000_000, 3).take(5)\`，它也只会调用 5 次 \`next()\`，内存中永远只存了 3 个 \`u32\`（12 字节），不会提前构造十亿长度的数组！

> [!WARN] 不要忘记半开区间 \`[start, end)\` 语义
> 本题要求产出严格小于 \`end\` 的值，因此终止条件是 \`self.current >= self.end\`（而非 \`>\`），当 \`start == end\` 时应立刻返回 \`None\`。

### 实战挑战

实现半开步进迭代器 \`StepRange\`：
- \`StepRange::new(start: u32, end: u32, step: u32) -> Self\`
- 为 \`StepRange\` 实现 \`Iterator<Item = u32>\`：
  - 从 \`start\` 起步，每次递增 \`step\`，产出所有严格小于 \`end\` 的值（半开区间 \`[start, end)\`）。
  - 若 \`step == 0\` 或 \`start >= end\`，迭代器立刻返回 \`None\`（绝不死循环）。
  - 注意使用 \`saturating_add\` 避免接近 \`u32::MAX\` 时溢出。`,
      starterCode: `struct StepRange {
    current: u32,
    end: u32,
    step: u32,
}

impl StepRange {
    fn new(start: u32, end: u32, step: u32) -> Self {
        Self { current: start, end, step }
    }
}

impl Iterator for StepRange {
    type Item = u32;

    fn next(&mut self) -> Option<Self::Item> {
        // TODO: 若 step == 0 或 current >= end 返回 None；否则返回当前值并安全推进
        None
    }
}

fn main() {
    let nums: Vec<u32> = StepRange::new(2, 15, 3).collect();
    println!("{nums:?}");
}
`,
      answerCode: `struct StepRange {
    current: u32,
    end: u32,
    step: u32,
}

impl StepRange {
    fn new(start: u32, end: u32, step: u32) -> Self {
        Self { current: start, end, step }
    }
}

impl Iterator for StepRange {
    type Item = u32;

    fn next(&mut self) -> Option<Self::Item> {
        if self.step == 0 || self.current >= self.end {
            return None;
        }
        let value = self.current;
        self.current = self.current.saturating_add(self.step);
        Some(value)
    }
}

fn main() {
    let nums: Vec<u32> = StepRange::new(2, 15, 3).collect();
    println!("{nums:?}");
}
`,
      testCases: [
        {
          id: "case_step_basic",
          title: "标准步进序列与标准库适配器组合",
          preview: "StepRange::new(2, 15, 3) => [2, 5, 8, 11, 14]",
          code: "let v: Vec<u32> = StepRange::new(2, 15, 3).collect();\nassert_eq!(v, vec![2, 5, 8, 11, 14]);\nlet even_sum: u32 = StepRange::new(2, 15, 3).filter(|n| n % 2 == 0).sum();\nassert_eq!(even_sum, 24);"
        },
        {
          id: "case_step_guards",
          title: "step=0 与空区间不死循环",
          preview: "step==0 或 start>=end 均返回空序列",
          code: "assert_eq!(StepRange::new(0, 10, 0).collect::<Vec<_>>(), vec![]);\nassert_eq!(StepRange::new(10, 10, 2).collect::<Vec<_>>(), vec![]);\nassert_eq!(StepRange::new(12, 5, 1).collect::<Vec<_>>(), vec![]);"
        },
        {
          id: "case_step_overflow",
          title: "接近 u32::MAX 不溢出",
          preview: "StepRange::new(u32::MAX - 2, u32::MAX, 5) => [u32::MAX - 2]",
          code: "assert_eq!(StepRange::new(u32::MAX - 2, u32::MAX, 5).collect::<Vec<_>>(), vec![u32::MAX - 2]);"
        }
      ]
    },
    {
      id: 27,
      stage: 6,
      title: "工程实战 · 内存安全日志分析器",
      difficulty: "实战",
      estimatedMinutes: 18,
      verifyMode: "test",
      goals: [
        "把单行解析抽离为返回 Option 的纯函数，用 ? 短路保持主统计循环清爽",
        "熟练组合 split_whitespace、matches!、strip_suffix 与 HashMap::entry",
        "写出对空行、损坏行、多余字段与零除边界全部免疫的容错分析器"
      ],
      hint: "写一个辅助函数 parse_log_line(line: &str) -> Option<(&str, &str, u64)>，校验恰好 3 段、级别匹配 [INFO]/[WARN]/[ERROR]、耗时去掉 \"ms\" 后可解析为 u64；主函数逐行聚合并在 total_valid == 0 时返回均耗时 0。",
      hints: [
        "抽一个辅助函数 fn parse_log_line(line: &str) -> Option<(&str, &str, u64)>：用 let mut parts = line.split_whitespace(); 连续三次 parts.next()? 取出 3 段，并用 if parts.next().is_some() { return None; } 拒绝多余字段。",
        "用 matches!(level, \"[INFO]\" | \"[WARN]\" | \"[ERROR]\") 校验级别；用 latency_raw.strip_suffix(\"ms\")?.parse().ok()? 提取毫秒数。",
        "主函数先跳过 trimmed.is_empty()（不计入 skipped_lines），合法行累加统计与 per_service，None 行累加 skipped_lines；最后注意 total_valid == 0 时 avg_latency_ms 为 0 防除零。"
      ],
      solutionNotes: [
        "将「单行格式校验」拆到返回 Option 的 parse_log_line 后，零拷贝返回 (&str, &str, u64) 切片元组，只有合法行才为 service 分配 String 键。",
        "if parts.next().is_some() { return None; } 顺手拦截了超过 3 段的异常行（例如 \"[INFO] auth 20ms extra\"），避免把残缺拼接行误算作合法日志。"
      ],
      think: {
        question: "日志分析工具遇到格式损坏的脏行时，为什么选择记录 skipped_lines 并继续，而不是遇到第一条坏行就直接返回 Err？",
        answer: "真实生产日志常常因为进程强杀或并发刷盘混入个别截断行。相比遇错即停导致整份排查报告报废，「容错继续 + 显式暴露 skipped_lines」既能产出可用指标，又绝不会静默掩盖数据损坏。"
      },
      sources: [
        { title: "Rust std: str::strip_suffix", url: "https://doc.rust-lang.org/std/primitive.str.html#method.strip_suffix" },
        { title: "Rust std: matches! 宏文档", url: "https://doc.rust-lang.org/std/macro.matches.html" }
      ],
      tutorial: `### 解析并聚合真实服务日志

后端排障工具经常需要快速吞吐成千上万行请求日志：

\`\`\`text
[INFO] auth 24ms
[ERROR] billing 310ms
[WARN] search 88ms
corrupted line here
\`\`\`

### 工程分解技巧：把「解析」与「聚合」一分为二

千万不要把字符串切分、后缀校验、错误累加全揉进一个巨大的 \`for\` 循环。先写一个返回 \`Option\` 的纯解析函数，借助 \`?\` 优雅短路：

\`\`\`rust
fn parse_log_line(line: &str) -> Option<(&str, &str, u64)> {
    let mut parts = line.split_whitespace();
    let level = parts.next()?;
    let service = parts.next()?;
    let latency_raw = parts.next()?;
    if parts.next().is_some() { return None; } // 拒绝超过 3 段的行
    if !matches!(level, "[INFO]" | "[WARN]" | "[ERROR]") { return None; }
    let ms: u64 = latency_raw.strip_suffix("ms")?.parse().ok()?;
    Some((level, service, ms))
}
\`\`\`

> [!WARN] 两个最容易漏掉的边界条件
> 1. **除零保护**：全空日志或全部为损坏行时 \`total_valid == 0\`，必须返回 \`avg_latency_ms: 0\`，否则整数除法直接 \`panic\`。
> 2. **恰好 3 段**：别忘了检查 \`parts.next().is_some()\`，否则 \`"[INFO] auth 20ms junk"\` 会蒙混过关；另外空行直接 \`continue\`，不计入 \`skipped_lines\`。

> [!TIP] 为什么用 \`strip_suffix("ms")\` 而不是 \`trim_end_matches("ms")\`？
> \`strip_suffix("ms")\` 精确剥离末尾的一次 \`"ms"\`（不以 \`"ms"\` 结尾立刻返回 \`None\`）；而 \`trim_end_matches\` 会反复删掉末尾所有 \`'m'\` 和 \`'s'\` 字符，语义完全不同！

### 实战挑战

实现 \`analyze_logs(raw: &str) -> LogReport\`：
- 空行直接忽略（不计入 \`skipped_lines\`）。
- 合法行按空白拆分为 **恰好 3 段**：\`level_tag service latency_str\`：
  - \`level_tag\` 须为 \`"[INFO]"\`、\`"[WARN]"\` 或 \`"[ERROR]"\`；
  - \`service\` 为非空服务名；
  - \`latency_str\` 须以 \`"ms"\` 结尾且前面可解析为 \`u64\`。
- 任一条件不满足的非空行计入 \`skipped_lines += 1\`。
- 有效行更新：\`total_valid\`、\`error_count\`（仅 \`[ERROR]\`）、\`per_service\` 计数，以及 \`avg_latency_ms\`（若 \`total_valid == 0\` 则为 \`0\`，否则 \`sum_ms / total_valid as u64\`）。`,
      starterCode: `use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct LogReport {
    total_valid: usize,
    error_count: usize,
    skipped_lines: usize,
    avg_latency_ms: u64,
    per_service: HashMap<String, usize>,
}

fn analyze_logs(raw: &str) -> LogReport {
    // TODO: 逐行解析 "[LEVEL] service 123ms"，汇总到 LogReport
    let _ = raw;
    LogReport {
        total_valid: 0,
        error_count: 0,
        skipped_lines: 0,
        avg_latency_ms: 0,
        per_service: HashMap::new(),
    }
}

fn main() {
    let logs = "\
[INFO] auth 20ms
[ERROR] billing 300ms
[WARN] auth 40ms
bad line
";
    println!("{:?}", analyze_logs(logs));
}
`,
      answerCode: `use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct LogReport {
    total_valid: usize,
    error_count: usize,
    skipped_lines: usize,
    avg_latency_ms: u64,
    per_service: HashMap<String, usize>,
}

fn parse_log_line(line: &str) -> Option<(&str, &str, u64)> {
    let mut parts = line.split_whitespace();
    let level = parts.next()?;
    let service = parts.next()?;
    let latency_raw = parts.next()?;
    if parts.next().is_some() {
        return None;
    }
    if !matches!(level, "[INFO]" | "[WARN]" | "[ERROR]") {
        return None;
    }
    let ms: u64 = latency_raw.strip_suffix("ms")?.parse().ok()?;
    Some((level, service, ms))
}

fn analyze_logs(raw: &str) -> LogReport {
    let mut total_valid = 0usize;
    let mut error_count = 0usize;
    let mut skipped_lines = 0usize;
    let mut latency_sum = 0u64;
    let mut per_service = HashMap::new();

    for line in raw.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        match parse_log_line(trimmed) {
            Some((level, service, ms)) => {
                total_valid += 1;
                if level == "[ERROR]" {
                    error_count += 1;
                }
                latency_sum += ms;
                *per_service.entry(service.to_string()).or_insert(0) += 1;
            }
            None => {
                skipped_lines += 1;
            }
        }
    }

    let avg_latency_ms = if total_valid == 0 {
        0
    } else {
        latency_sum / (total_valid as u64)
    };

    LogReport {
        total_valid,
        error_count,
        skipped_lines,
        avg_latency_ms,
        per_service,
    }
}

fn main() {
    let logs = "\
[INFO] auth 20ms
[ERROR] billing 300ms
[WARN] auth 40ms
bad line
";
    println!("{:?}", analyze_logs(logs));
}
`,
      testCases: [
        {
          id: "case_mixed_logs",
          title: "混合日志与损坏行统计",
          preview: "valid=3, errors=1, skipped=2, avg=120ms, auth:2, billing:1",
          code: 'let logs = "\\n[INFO] auth 20ms\\n[ERROR] billing 300ms\\n[WARN] auth 40ms\\nbad line\\n[DEBUG] x 10ms\\n";\nlet r = analyze_logs(logs);\nassert_eq!(r.total_valid, 3);\nassert_eq!(r.error_count, 1);\nassert_eq!(r.skipped_lines, 2);\nassert_eq!(r.avg_latency_ms, 120);\nassert_eq!(r.per_service.get("auth"), Some(&2));\nassert_eq!(r.per_service.get("billing"), Some(&1));'
        },
        {
          id: "case_extra_tokens_and_bad_unit",
          title: "多余字段与错误耗时单位拦截",
          preview: "4 段日志、缺少 ms 后缀、负数毫秒均计入 skipped_lines",
          code: 'let logs = "[INFO] api 15ms extra\\n[INFO] api 15s\\n[ERROR] api -5ms\\n";\nlet r = analyze_logs(logs);\nassert_eq!(r.total_valid, 0);\nassert_eq!(r.skipped_lines, 3);\nassert_eq!(r.avg_latency_ms, 0);'
        },
        {
          id: "case_empty_logs",
          title: "全空日志零除保护",
          preview: 'analyze_logs("  \\n  ") => 全 0',
          code: 'let r = analyze_logs("  \\n  ");\nassert_eq!(r.total_valid, 0);\nassert_eq!(r.skipped_lines, 0);\nassert_eq!(r.avg_latency_ms, 0);\nassert!(r.per_service.is_empty());'
        }
      ]
    },
    {
      id: 28,
      stage: 6,
      title: "结课实战 · 迷你内存任务引擎 TaskForge",
      difficulty: "实战",
      estimatedMinutes: 20,
      verifyMode: "test",
      goals: [
        "融会贯通 28 章核心：结构体封装、枚举状态机、Result 错误传播、BTreeMap 与迭代器",
        "写出零拷贝的借用查询接口 by_tag(&self) -> Vec<&Task> 与稳定 ID 升序输出",
        "了解通关后的真实 Rust 生态进阶路线（Cargo / serde / tokio / thiserror）"
      ],
      hint: "create 校验 trim 后标题非空并用迭代器清洗小写非空标签；advance 通过 self.tasks.get_mut(&id).ok_or(TaskError::NotFound)? 原地推进状态机；by_tag 利用 BTreeMap::values() 天然按 ID 升序返回 Vec<&Task>。",
      hints: [
        "create 中先检查 title.trim() 非空，再分配 let id = self.next_id; self.next_id += 1;，标签可用 tags.iter().map(|t| t.trim().to_lowercase()).filter(|t| !t.is_empty()).collect()。",
        "advance 中通过 self.tasks.get_mut(&id).ok_or(TaskError::NotFound)? 拿到可变任务引用，再用穷尽 match task.status 流转 Todo -> Doing -> Done（Done 时返回 Err(TaskError::AlreadyDone)）。",
        "by_tag(&self, tag: &str) -> Vec<&Task> 先把 target 规整为 tag.trim().to_lowercase()，再遍历 self.tasks.values()（天然按 ID 升序）过滤返回借用引用 Vec<&Task>。"
      ],
      solutionNotes: [
        "by_tag 返回 Vec<&Task> 而非 Vec<Task>：借用 self.tasks 中的任务引用，零克隆成本，同时编译器靠生命周期省略规则自动确保返回值不会活过 TaskEngine。",
        "用 BTreeMap<u32, Task> 代替 HashMap，使 by_tag 无需额外排序就能保证严格按任务 ID 升序输出，结果 100% 稳定可测。"
      ],
      think: {
        question: "为什么结课引擎选择 BTreeMap<u32, Task> 而不是 HashMap<u32, Task>？",
        answer: "BTreeMap 按键（任务 ID）天然保持升序，调用 self.tasks.values() 导出列表或按标签过滤时无需额外排序，结果天生稳定可测；同时 O(log n) 复杂度在内存级任务看板中性能绰绰有余。"
      },
      sources: [
        { title: "Rust std: BTreeMap 文档", url: "https://doc.rust-lang.org/std/collections/struct.BTreeMap.html" },
        { title: "The Cargo Book: 下一步迈向真实工程", url: "https://doc.rust-lang.org/cargo/" }
      ],
      tutorial: `### 结课综合项目：打造 TaskForge 任务引擎

最后一章将全课程的核心积木拼装成一个真实的内存任务内核——同时运用**所有权封装、枚举状态机、\`Result\` 错误建模、有序映射 \`BTreeMap\`、生命周期借用查询与迭代器管线**：

\`\`\`text
Todo  ──advance()──>  Doing  ──advance()──>  Done  ──advance()──>  Err(AlreadyDone)
\`\`\`

### 核心设计一览

| 组件 | 选型理由 | 对应核心知识点 |
| --- | --- | --- |
| \`BTreeMap<u32, Task>\` | 按任务 ID 天然升序，无需额外排序 | 集合选型（第 17、28 章） |
| \`Status\` + \`TaskError\` | 穷尽状态流转 + 结构化业务错误 | 枚举与 \`Result\`（第 12、14 章） |
| \`by_tag(&self) -> Vec<&Task>\` | 直接借用容器内任务，零深拷贝 | 切片借用与生命周期省略（第 7、20 章） |
| \`count_by_status\` | 单行声明式 \`.values().filter(...).count()\` | 迭代器零成本抽象（第 22 章） |

> [!TIP] 通关 28 章后，迈向真实 Rust 工程的进阶地图
> 当你用零警告通过本章并拿下「精锻」徽章后，你已经具备上手真实生产项目的全部核心功底。接下来可以在本机用 \`cargo new\` 开启实战，重点认识 4 个生态基石：
> - **\`serde\` + \`serde_json\`**：行业标准零拷贝序列化框架
> - **\`thiserror\` / \`anyhow\`**：库错误与应用错误的人体工学封装
> - **\`clap\`**：基于派生宏的强类型命令行解析器
> - **\`tokio\` + \`axum\`**：高性能异步运行时与现代 Web 框架

> [!WARN] \`by_tag\` 细节别遗漏
> 传入查询标签时（例如 \`" RUST "\`），记得先 \`.trim().to_lowercase()\` 再比对；创建任务时如果传入空或纯空白标签（如 \`""\`），应过滤掉而不存进 \`task.tags\`。

### 实战挑战

完善 \`TaskEngine\` 的以下方法：
1. \`TaskEngine::new() -> Self\`：初始化空引擎（首个任务 ID 为 \`1\`）。
2. \`create(&mut self, title: &str, tags: &[&str]) -> Result<u32, TaskError>\`：
   - 去除首尾空白后的标题若为空，返回 \`Err(TaskError::EmptyTitle)\`。
   - 分配自增 ID（1, 2, 3...），初始状态为 \`Status::Todo\`，将去空白后的非空标签统一转小写存入 \`Vec<String>\`，插入 \`BTreeMap\` 并返回 \`Ok(id)\`。
3. \`get(&self, id: u32) -> Option<&Task>\`：按 ID 借用查询任务。
4. \`advance(&mut self, id: u32) -> Result<Status, TaskError>\`：
   - 找不到返回 \`Err(TaskError::NotFound)\`。
   - \`Todo -> Doing\`、\`Doing -> Done\`，返回新状态 \`Ok(status)\`；若已是 \`Done\` 则返回 \`Err(TaskError::AlreadyDone)\`。
5. \`by_tag(&self, tag: &str) -> Vec<&Task>\`：忽略大小写（并去除两端空白）匹配包含该标签的所有任务引用，按任务 ID 升序返回。
6. \`count_by_status(&self, status: Status) -> usize\`：统计指定状态的任务总数。`,
      starterCode: `use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Status {
    Todo,
    Doing,
    Done,
}

#[derive(Debug, PartialEq, Eq)]
enum TaskError {
    EmptyTitle,
    NotFound,
    AlreadyDone,
}

#[derive(Debug, PartialEq, Eq)]
struct Task {
    id: u32,
    title: String,
    status: Status,
    tags: Vec<String>,
}

struct TaskEngine {
    next_id: u32,
    tasks: BTreeMap<u32, Task>,
}

impl TaskEngine {
    fn new() -> Self {
        Self {
            next_id: 1,
            tasks: BTreeMap::new(),
        }
    }

    fn create(&mut self, title: &str, tags: &[&str]) -> Result<u32, TaskError> {
        // TODO: 校验非空标题，规范化标签，分配自增 ID 并存入 BTreeMap
        let _ = (title, tags);
        Err(TaskError::EmptyTitle)
    }

    fn get(&self, id: u32) -> Option<&Task> {
        self.tasks.get(&id)
    }

    fn advance(&mut self, id: u32) -> Result<Status, TaskError> {
        // TODO: Todo -> Doing -> Done，不存在报 NotFound，已 Done 报 AlreadyDone
        let _ = id;
        Err(TaskError::NotFound)
    }

    fn by_tag(&self, tag: &str) -> Vec<&Task> {
        // TODO: 忽略大小写筛选包含 tag 的任务（按 ID 升序）
        let _ = tag;
        Vec::new()
    }

    fn count_by_status(&self, status: Status) -> usize {
        // TODO: 统计处于指定状态的任务数
        let _ = status;
        0
    }
}

fn main() {
    let mut engine = TaskEngine::new();
    match engine.create("设计 Rust 引擎", &["Rust", "Core"]) {
        Ok(id) => {
            let next_status = engine.advance(id);
            let title = engine.get(id).map(|t| t.title.as_str()).unwrap_or("");
            let tagged = engine.by_tag("rust").len();
            println!("task #{id} ({title}) => {next_status:?}, tagged={tagged}, doing={}", engine.count_by_status(Status::Doing));
        }
        Err(err) => println!("待实现: {err:?}"),
    }
}
`,
      answerCode: `use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Status {
    Todo,
    Doing,
    Done,
}

#[derive(Debug, PartialEq, Eq)]
enum TaskError {
    EmptyTitle,
    NotFound,
    AlreadyDone,
}

#[derive(Debug, PartialEq, Eq)]
struct Task {
    id: u32,
    title: String,
    status: Status,
    tags: Vec<String>,
}

struct TaskEngine {
    next_id: u32,
    tasks: BTreeMap<u32, Task>,
}

impl TaskEngine {
    fn new() -> Self {
        Self {
            next_id: 1,
            tasks: BTreeMap::new(),
        }
    }

    fn create(&mut self, title: &str, tags: &[&str]) -> Result<u32, TaskError> {
        let clean_title = title.trim();
        if clean_title.is_empty() {
            return Err(TaskError::EmptyTitle);
        }
        let id = self.next_id;
        self.next_id += 1;
        let clean_tags = tags
            .iter()
            .map(|t| t.trim().to_lowercase())
            .filter(|t| !t.is_empty())
            .collect();
        self.tasks.insert(
            id,
            Task {
                id,
                title: clean_title.to_string(),
                status: Status::Todo,
                tags: clean_tags,
            },
        );
        Ok(id)
    }

    fn get(&self, id: u32) -> Option<&Task> {
        self.tasks.get(&id)
    }

    fn advance(&mut self, id: u32) -> Result<Status, TaskError> {
        let task = self.tasks.get_mut(&id).ok_or(TaskError::NotFound)?;
        let next = match task.status {
            Status::Todo => Status::Doing,
            Status::Doing => Status::Done,
            Status::Done => return Err(TaskError::AlreadyDone),
        };
        task.status = next;
        Ok(next)
    }

    fn by_tag(&self, tag: &str) -> Vec<&Task> {
        let target = tag.trim().to_lowercase();
        self.tasks
            .values()
            .filter(|t| t.tags.iter().any(|x| x == &target))
            .collect()
    }

    fn count_by_status(&self, status: Status) -> usize {
        self.tasks.values().filter(|t| t.status == status).count()
    }
}

fn main() {
    let mut engine = TaskEngine::new();
    match engine.create("设计 Rust 引擎", &["Rust", "Core"]) {
        Ok(id) => {
            let next_status = engine.advance(id);
            let title = engine.get(id).map(|t| t.title.as_str()).unwrap_or("");
            let tagged = engine.by_tag("rust").len();
            println!("task #{id} ({title}) => {next_status:?}, tagged={tagged}, doing={}", engine.count_by_status(Status::Doing));
        }
        Err(err) => println!("待实现: {err:?}"),
    }
}
`,
      testCases: [
        {
          id: "case_lifecycle",
          title: "创建、流转状态机与终态保护",
          preview: "create -> Todo -> advance => Doing -> advance => Done -> AlreadyDone",
          code: 'let mut e = TaskEngine::new();\nlet id = e.create("  学习所有权  ", &["Rust", "Core"]).unwrap();\nassert_eq!(id, 1);\nassert_eq!(e.get(1).unwrap().title, "学习所有权");\nassert_eq!(e.advance(1), Ok(Status::Doing));\nassert_eq!(e.advance(1), Ok(Status::Done));\nassert_eq!(e.advance(1), Err(TaskError::AlreadyDone));\nassert_eq!(e.advance(99), Err(TaskError::NotFound));'
        },
        {
          id: "case_validation_and_query",
          title: "空标题拒绝、按标签有序查询与状态统计",
          preview: "by_tag 忽略大小写按 ID 升序，count_by_status 精确统计",
          code: 'let mut e = TaskEngine::new();\nassert_eq!(e.create("   ", &["rust"]), Err(TaskError::EmptyTitle));\nlet a = e.create("任务 A", &["Rust", "CLI"]).unwrap();\nlet b = e.create("任务 B", &["Web"]).unwrap();\nlet c = e.create("任务 C", &["rust", ""]).unwrap();\ne.advance(b).unwrap();\nlet rust_tasks = e.by_tag("RUST");\nassert_eq!(rust_tasks.iter().map(|t| t.id).collect::<Vec<_>>(), vec![a, c]);\nassert_eq!(e.count_by_status(Status::Todo), 2);\nassert_eq!(e.count_by_status(Status::Doing), 1);\nassert_eq!(e.count_by_status(Status::Done), 0);'
        },
        {
          id: "case_empty_engine_and_tag_trim",
          title: "空引擎查询与带空白标签归一化",
          preview: 'get(1)==None, by_tag(" rust ") 精确命中，空标签不入库',
          code: 'let mut e = TaskEngine::new();\nassert_eq!(e.get(1), None);\nassert!(e.by_tag("rust").is_empty());\nlet id = e.create("收尾", &["  Rust  ", "   "]).unwrap();\nassert_eq!(e.get(id).unwrap().tags, vec!["rust"]);\nassert_eq!(e.by_tag(" RUST ").len(), 1);'
        }
      ]
    }
  ];
})();
