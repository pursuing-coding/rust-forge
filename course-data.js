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
      estimatedMinutes: 6,
      verifyMode: "stdout",
      expectedStdout: "Hello, Rust World!",
      goals: [
        "认识程序入口函数 fn main()",
        "用 println! 宏输出文本并理解末尾的感叹号 !",
        "运行代码并核对标准输出"
      ],
      hint: "在 main 函数花括号内调用 println!(\"Hello, Rust World!\");，注意英文双引号、感叹号和末尾分号。",
      think: {
        question: "为什么 println! 后面带一个感叹号 !，而不是普通函数 println()？",
        answer: "在 Rust 中，带 ! 表示宏（macro）而非普通函数。println! 会在编译期检查格式字符串与参数个数、类型是否匹配，从而把格式化错误提前消灭在编译阶段，而不是等到线上崩溃。"
      },
      sources: [
        { title: "The Rust Book: Hello, World!", url: "https://doc.rust-lang.org/book/ch01-02-hello-world.html" },
        { title: "Rust by Example: 格式化输出", url: "https://doc.rust-lang.org/rust-by-example/hello/print.html" }
      ],
      tutorial: `### 认识 Rust 程序的起点

每个可执行 Rust 程序都从 \`fn main()\` 开始按顺序执行。\`fn\` 用来声明函数，花括号 \`{}\` 包裹函数体。

\`\`\`rust
fn main() {
    let lang = "Rust";
    println!("你好，{}！", lang);
}
\`\`\`

- \`println!\` 会输出文本并在末尾自动换行；\`{}\` 是默认占位符，按顺序替换为后面的参数。
- 每条语句以英文分号 \`;\` 结尾。
- Rust 编译器 \`rustc\` 以报错清晰著称：一旦漏写分号或引号，点击下方「定位第 … 行」即可直达出错位置。

> [!TIP] 编译器是你的搭档
> 在 Rust 里，报错信息往往会直接给出修复建议（\`help:\`）。先从第一条错误开始修，后面的连锁报错通常会一起消失。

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
        "理解 Rust 变量默认不可变，以及何时显式添加 mut",
        "区分可变修改（mut）与变量遮蔽（shadowing）",
        "掌握显式数值转换 as 与 format! 格式化小数"
      ],
      hint: "u32 与 f64 不能直接相乘，先写 qty as f64；format_bill 中用 {:.2} 保留两位小数。",
      think: {
        question: "既然加个 mut 就能改值，为什么 Rust 要默认让变量不可变？",
        answer: "默认不可变让阅读代码的人一眼就能确定某个绑定不会被悄悄篡改，也帮助编译器做更激进的优化；当你确实需要修改状态时，显式写上 let mut 就是对未来维护者的清晰契约。"
      },
      sources: [
        { title: "The Rust Book: 变量与可变性", url: "https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html" }
      ],
      tutorial: `### 默认不可变，显式声明 \`mut\`

用 \`let\` 绑定的变量默认不可修改；只有加上 \`mut\`，才能在之后重新赋值。

\`\`\`rust
let price: f64 = 12.5;
let mut count: u32 = 1;
count += 2;
let total = (count as f64) * price;
println!("总计: {:.2}", total);
\`\`\`

### 遮蔽（Shadowing）与 \`mut\` 的区别

| 对比维度 | \`let mut x = ...\` | 再次 \`let x = ...\`（遮蔽） |
| --- | --- | --- |
| 能否改变值 | 可以 | 可以（创建新绑定） |
| 能否改变类型 | 不行（类型固定） | 可以（例如把 \`&str\` 转为 \`usize\`） |
| 后续是否可变 | 仍然可变 | 恢复默认不可变 |

> [!WARN] Rust 不做隐式数值类型转换
> \`u32 * f64\` 会直接编译报错（\`E0277\`）。必须显式写 \`qty as f64 * unit_price\`，杜绝 C/C++ 中悄悄截断或精度丢失的隐患。

### 实战挑战

补全下面两个函数：
1. \`compute_total(qty: u32, unit_price: f64) -> f64\`：返回总价 \`(qty as f64) * unit_price\`。
2. \`format_bill(item: &str, qty: u32, unit_price: f64) -> String\`：返回格式为 \`"商品 x数量 = 金额"\` 的字符串，金额保留 **2 位小数**（使用 \`format!("{item} x{qty} = {:.2}", total)\`）。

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
        "熟悉常用整数类型 i32、usize 与浮点 f64",
        "用元组（Tuple）一次返回多个不同类型的值并解构",
        "使用定长数组 [T; N] 并认识 Rust 的安全越界检查"
      ],
      hint: "把 min 和 max 都初始化为 scores[0]，遍历 scores 更新最小、最大与总和，最后用 (sum as f64) / (scores.len() as f64) 计算均值。",
      think: {
        question: "如果用下标访问数组 scores[10] 超出长度，Rust 与 C/C++ 有什么本质不同？",
        answer: "C/C++ 越界读取属于未定义行为（UB），可能悄悄读出脏内存或造成安全漏洞；Rust 会在运行期做边界检查并立刻 panic，宁可安全中止也不允许内存越界。"
      },
      sources: [
        { title: "The Rust Book: 数据类型", url: "https://doc.rust-lang.org/book/ch03-02-data-types.html" }
      ],
      tutorial: `### 标量类型速览

- **有符号整数**：\`i8\` / \`i16\` / \`i32\`（默认）/ \`i64\` / \`isize\`
- **无符号整数**：\`u8\` / \`u16\` / \`u32\` / \`u64\` / \`usize\`（集合索引与长度专用）
- **浮点与布尔**：\`f64\`（默认）、\`f32\`、\`bool\`、\`char\`（4 字节 Unicode 标量值，支持中文和 emoji）

### 元组与定长数组

\`\`\`rust
let point: (i32, i32) = (10, 20);
let (x, y) = point; // 模式解构，也可用 point.0 访问

let scores: [i32; 4] = [80, 92, 76, 88];
let first = scores[0];
println!("x={x}, y={y}, first={first}, len={}", scores.len());
\`\`\`

> [!TIP] 初始化极值的安全习惯
> 求数组最小/最大值时，直接用首个元素 \`scores[0]\` 初始化，比硬编码 \`0\` 或 \`9999\` 更稳健——即使数组全是负数也能算对。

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
        "区分语句（加分号）与表达式（产生返回值）",
        "用 if / else 表达式直接产出结果",
        "熟练使用 for 与闭区间 1..=n"
      ],
      hint: "grade_label 先拦截 < 0 || > 100；sum_multiples 用 for i in 1..=n 判断 i % 3 == 0 || i % 5 == 0。",
      think: {
        question: "Rust 里为什么没有 C/Java 的三元运算符 condition ? a : b？",
        answer: "因为 if 本身就是表达式，直接写 let x = if cond { a } else { b }; 就能求值并返回，可读性更强，也无需引入额外符号。"
      },
      sources: [
        { title: "The Rust Book: 控制流", url: "https://doc.rust-lang.org/book/ch03-05-control-flow.html" }
      ],
      tutorial: `### 一切皆表达式（Expression-Oriented）

在 Rust 中，\`if\`、\`match\` 甚至普通代码块 \`{}\` 都可以求值并直接赋值：

\`\`\`rust
let status = if score >= 60 { "pass" } else { "fail" };
\`\`\`

- \`if\` 的条件必须是严格的 \`bool\`（不能拿整数 \`if 1\` 当真值）。
- 所有分支返回的类型必须一致。

### 三种循环：\`for\`、\`while\`、\`loop\`

\`\`\`rust
let mut sum = 0;
for i in 1..=5 { // 1..=5 包含 5；1..5 不包含 5
    sum += i;
}
\`\`\`

- 需要遍历区间或集合时首选 \`for\`，安全且无下标越界风险。
- \`loop\` 可以通过 \`break value;\` 带值跳出。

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
        "习惯用隐式尾表达式（不加分号）作为函数返回值",
        "理解提前 return 的适用场景",
        "完成阶段 1 综合函数练习"
      ],
      hint: "is_prime 先处理 n < 2 返回 false，再用 while d * d <= n 检查因子；clamp_and_scale 可直接调用 value.clamp(min, max) * factor。",
      think: {
        question: "函数最后一行多写了一个分号 ; 会导致什么编译报错？",
        answer: "加上分号后，表达式就变成了语句，函数块求值类型为单元类型 ()，rustc 会报 E0308 mismatched types（期望返回值类型，实际找到 ()），并提示你去掉分号。"
      },
      sources: [
        { title: "The Rust Book: 函数", url: "https://doc.rust-lang.org/book/ch03-03-how-functions-work.html" }
      ],
      tutorial: `### 尾表达式：地道 Rust 函数的写法

Rust 函数必须显式标注参数类型与返回类型（\`-> T\`），函数体最后一个不带分号的表达式就是返回值：

\`\`\`rust
fn double(x: i32) -> i32 {
    x * 2 // 注意没有分号
}
\`\`\`

遇到前置守卫条件时，用 \`return\` 提前退出可以让主流程保持扁平、少嵌套：

\`\`\`rust
fn is_even_positive(n: i32) -> bool {
    if n <= 0 {
        return false;
    }
    n % 2 == 0
}
\`\`\`

> [!WARN] 乘法溢出细节
> 在试除法判断素数时，用 \`d <= n / d\` 比 \`d * d <= n\` 更不容易在大 \`u32\` 上发生乘法溢出。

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
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "理解 Rust 所有权三条核心规则与自动释放（Drop）",
        "分清堆数据的 Move（如 String）与栈数据的 Copy（如 i32）",
        "掌握显式 clone() 与按值转移所有权的返回值设计"
      ],
      hint: "take_and_shout 可以先对 s 调用 trim().to_uppercase() 再拼上 '!'；duplicate_with_tag 返回 (s.to_string(), format!(\"[{tag}] {s}\"))。",
      think: {
        question: "为什么 let s2 = s1; 之后访问 s1 会报 E0382，而 let y = x;（i32）却不会？",
        answer: "String 在堆上持有内存缓冲区，如果两个变量同时拥有同一块堆内存，离开作用域就会触发二次释放（double free）。Rust 通过 Move 让 s1 立即失效；而 i32 完全在栈上且实现了 Copy Trait，按位拷贝成本极低。"
      },
      sources: [
        { title: "The Rust Book: 什么是所有权？", url: "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html" }
      ],
      tutorial: `### 所有权三条铁律

1. Rust 中的每个值都有一个**所有者（owner）**。
2. 同一时刻，一个值只能有**唯一**的所有者。
3. 当所有者离开作用域，该值会被自动释放（调用 \`Drop\`），无需 GC，也不会内存泄漏。

\`\`\`rust
let s1 = String::from("rust");
let s2 = s1;           // 所有权 Move 到 s2，s1 不再有效
let s3 = s2.clone();   // 显式深拷贝堆数据，s2 与 s3 各自独立
println!("{s2} & {s3}");
\`\`\`

| 类型类别 | 典型代表 | 赋值 / 传参行为 |
| --- | --- | --- |
| 栈上定长标量（\`Copy\`） | \`i32\`、\`f64\`、\`bool\`、\`char\`、\`&str\` | 按位复制，原变量仍可用 |
| 堆上动态资源（非 \`Copy\`） | \`String\`、\`Vec<T>\`、\`Box<T>\` | 转移所有权（Move），原变量失效 |

> [!WARN] 警惕无意间的过度 \`.clone()\`
> 新手遇到 \`E0382\` 时常忍不住到处加 \`.clone()\`。只有当调用方确实需要两份独立堆数据时才拷贝；绝大多数只读场景，下一章的**借用（\`&T\`）**才是正解。

### 实战挑战

实现下面两个函数，体验所有权转移与独立副本构造：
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
        "使用 &T 零拷贝只读访问数据而不夺走所有权",
        "使用 &mut T 原地修改数据",
        "牢记借用铁律：同一作用域内“多读”或“一写”互斥"
      ],
      hint: "count_words 可用 text.split_whitespace().count()；normalize_scores 用 for score in scores.iter_mut() { *score = (*score).clamp(0, 100); }。",
      think: {
        question: "为什么 Rust 不允许同时存在一个不可变引用 &T 和一个可变引用 &mut T？",
        answer: "这在编译期彻底消除了“一边读、一边改导致迭代器失效或数据竞争”的经典 Bug（例如 C++ 中遍历 vector 时 push_back 导致底层重新分配使指针悬垂）。"
      },
      sources: [
        { title: "The Rust Book: 引用与借用", url: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html" }
      ],
      tutorial: `### 借用（Borrowing）：只借不拿

把 \`&x\` 传给函数，相当于给对方一张只读访问卡——函数结束后所有权仍留在原处。需要修改时，则传递唯一的可变借用 \`&mut x\`。

\`\`\`rust
fn add_bonus(scores: &mut Vec<i32>, bonus: i32) {
    for score in scores.iter_mut() {
        *score += bonus; // 解引用 *score 修改原值
    }
}
\`\`\`

### 借用检查器核心规则

- 任意时刻，要么拥有**任意多个不可变引用 \`&T\`**，要么拥有**恰好一个可变引用 \`&mut T\`**。
- 引用必须永远有效，绝不能出现悬垂引用（dangling reference）。

> [!TIP] 遍历 \`Vec\` 的三种借用姿势
> - \`for x in &vec\`：不可变借用每个元素（\`x: &T\`）
> - \`for x in &mut vec\`：可变借用每个元素（\`x: &mut T\`），原地修改写 \`*x = ...\`
> - \`for x in vec\`：消费整个 \`Vec\`，转移每个元素的所有权

### 实战挑战

实现以下两个函数：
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
        "理解切片是不拥有数据的胖指针（指针 + 长度）",
        "知道为什么函数参数优先写 &str / &[T] 而非 &String / &Vec<T>",
        "避免在 UTF-8 字符串上按字节盲目下标索引"
      ],
      hint: "first_word 可用 s.split_whitespace().next().unwrap_or(\"\")；window_max 先判 nums.is_empty()，否则用首元素起步遍历求最大并包装为 Some(max)。",
      think: {
        question: "为什么 Rust 禁止直接用 s[0] 取 String 的第一个字符？",
        answer: "Rust 字符串内部采用 UTF-8 变长编码：英文占 1 字节，中文通常占 3 字节，emoji 可占 4 字节。s[0] 若返回单字节对多字节字符毫无意义，而扫描字符又不是 O(1) 操作，所以 Rust 要求明确选择 .bytes()、.chars() 或安全切片。"
      },
      sources: [
        { title: "The Rust Book: Slice 切片类型", url: "https://doc.rust-lang.org/book/ch04-03-slices.html" }
      ],
      tutorial: `### 切片（Slice）：零拷贝的窗口视图

切片指向集合中的一段连续区间，本身只是 \`(指针, 长度)\`，不拷贝任何数据：

\`\`\`rust
let nums = vec![10, 20, 30, 40];
let mid: &[i32] = &nums[1..3]; // [20, 30]

let text = String::from("hello rust");
let word: &str = &text[0..5];  // "hello"
\`\`\`

> [!TIP] 黄金参数法则
> 写只读函数参数时，**永远优先接受 \`&str\` 和 \`&[T]\`**，而不是 \`&String\` 和 \`&Vec<T>\`。
> 因为 \`&String\` 会通过 Deref 自动转为 \`&str\`，\`&Vec<T>\` 与定长数组 \`&[T; N]\` 也能无缝转为 \`&[T]\`，通用性高出一个维度。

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
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "理解非词法生命周期（NLL）：引用在最后一次使用处即结束",
        "学会通过缩短借用范围或先算出结果再 push 来化解 E0502",
        "用标准库 slice::swap 安全交换可变切片中的两个元素"
      ],
      hint: "append_summary 先算出 summary 字符串（此时对 items 的不可变借用已结束），再 items.push(summary)；swap_ends 先检查 nums.len() >= 2 再调用 nums.swap(0, last)。",
      think: {
        question: "为什么不能直接写 std::mem::swap(&mut nums[0], &mut nums[last])？",
        answer: "两次下标索引都会对整个切片 nums 发起可变借用，借用检查器在编译期无法证明 0 != last，因此报错 E0499（同一值同时被多次可变借用）。标准库的 nums.swap(0, last) 或 split_at_mut 内部安全封装了互不重叠的借用。"
      },
      sources: [
        { title: "Rust Reference: slice::swap", url: "https://doc.rust-lang.org/std/primitive.slice.html#method.swap" }
      ],
      tutorial: `### 看懂借用生命周期的真实终点（NLL）

现代 Rust 采用**非词法生命周期（Non-Lexical Lifetimes）**：一个引用的存活期在它**最后一次被读取**的那一行就结束了，无需等到右花括号 \`}\`。

\`\`\`rust
let mut tags = vec![String::from("rust")];
let count = tags.len(); // 不可变借用在此行结束
tags.push(format!("total={count}")); // 安全地发起可变借用
\`\`\`

### 为什么下面这段代码会报 \`E0502\`？

\`\`\`rust
// 反例：first 还借用着 items，下一行却要可变借用 items.push(...)
let first = &items[0];
items.push(format!("copy:{first}")); // E0502!
\`\`\`

修复思路非常直接：**先把需要的数据计算或拷贝出来，让不可变借用提前结束**，再修改容器。

> [!TIP] 同时修改切片内两个元素
> 遇到「需要交换切片中两处元素」时，优先使用内置的 \`nums.swap(i, j)\` 或 \`split_at_mut\`，干净且零 \`unsafe\`。

### 实战挑战

实现以下两个安全通过借用检查的函数：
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
        "综合运用 &str 切片、字符过滤与 String 所有权构建",
        "正确处理标点清洗、小写规范化与空词剔除",
        "写出零越界风险、逻辑清晰的字符串管线"
      ],
      hint: "遍历 raw.split_whitespace()，对每段用 trim_matches(|c: char| !c.is_alphanumeric()) 去掉首尾标点，非空时转小写 push 进结果 Vec。",
      think: {
        question: "如果文本包含内部连字符（如 rust-lang），trim_matches 与过滤全部非字母字符相比有什么优势？",
        answer: "trim_matches 只剥离单词两端的标点，不会误删单词中间的连字符或撇号，同时在切片层面零拷贝完成裁剪，只有确定非空后才分配最终的小写 String。"
      },
      sources: [
        { title: "Rust std: str::trim_matches", url: "https://doc.rust-lang.org/std/primitive.str.html#method.trim_matches" }
      ],
      tutorial: `### 阶段 2 综合实战：把借用与切片用顺手

做搜索引擎或日志分析的第一步，往往是把杂乱原始文本清洗成规整的词元（token）列表：

\`\`\`rust
let token = "  (Rust!) ".trim_matches(|c: char| !c.is_alphanumeric());
// token == "Rust"，全程零堆分配
\`\`\`

- 先在 \`&str\` 切片层面切分、剥离两端标点，只有非空词元才通过 \`.to_lowercase()\` 生成拥有所有权的 \`String\`。
- 这种「**借用过滤 → 末步分配**」的模式，正是高性能 Rust 代码的典型风格。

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
        "用 struct 组织关联字段，并在 impl 块中实现关联函数与方法",
        "区分 &self（只读）、&mut self（修改）与 self（消费）接收者",
        "借助 #[derive(Debug, PartialEq)] 自动生成调试输出与相等比较"
      ],
      hint: "withdraw 需判断 amount > 0 && amount <= self.balance，成功则扣减并返回 true，否则返回 false；deposit 仅当 amount > 0 时增加余额。",
      think: {
        question: "Rust 为什么把字段定义（struct）和行为实现（impl）分开写，而不是像 Java/C++ 那样全塞进 class {}？",
        answer: "分离数据与行为让结构体可以按模块拆成多个 impl 块，也能在后续为同一类型分别实现不同 Trait，完全避开了传统面向对象脆弱的深层继承树。"
      },
      sources: [
        { title: "The Rust Book: 结构体与方法语法", url: "https://doc.rust-lang.org/book/ch05-03-method-syntax.html" }
      ],
      tutorial: `### 定义数据与绑定方法

Rust 没有 \`class\` 关键字，而是用 \`struct\` 描述状态、\`impl\` 块承载方法：

\`\`\`rust
#[derive(Debug, PartialEq)]
struct Counter {
    value: i32,
}

impl Counter {
    fn new(initial: i32) -> Self { Self { value: initial } }
    fn get(&self) -> i32 { self.value }
    fn inc(&mut self) { self.value += 1; }
}
\`\`\`

| 接收者 | 含义 | 典型用途 |
| --- | --- | --- |
| \`&self\` | 不可变借用自身 | 查询属性、计算派生值 |
| \`&mut self\` | 可变借用自身 | 变更内部状态（如存款、扣款） |
| \`self\` | 消费所有权 | 状态机转换、生成最终产物 |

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
        "用带数据的 enum（代数数据类型）精确建模多种状态或指令",
        "用 match 解构枚举载荷，体验编译期穷尽性检查",
        "认识 if let 简化单分支匹配"
      ],
      hint: "在 apply_commands 中用 match cmd { Command::Move(dx, dy) => ..., Command::Scale(f) => ..., Command::Reset => ... } 更新坐标 (x, y)。",
      think: {
        question: "如果以后给 Command 枚举新增一个变体 Rotate，match 表达式会发生什么？",
        answer: "如果没有滥用通配符 _，编译器会立刻报 E0004 non-exhaustive patterns，列出每一处漏掉 Rotate 的 match 分支。这让状态机演进极其安全。"
      },
      sources: [
        { title: "The Rust Book: 枚举与模式匹配", url: "https://doc.rust-lang.org/book/ch06-02-match.html" }
      ],
      tutorial: `### 带载荷的 \`enum\` + 穷尽 \`match\`

Rust 的枚举远比 C/Java 的常量枚举强大——每个变体都能携带各自专属的数据结构：

\`\`\`rust
enum Command {
    Move(i32, i32),
    Scale(i32),
    Reset,
}

let desc = match cmd {
    Command::Move(dx, dy) => format!("平移 ({dx}, {dy})"),
    Command::Scale(k) => format!("缩放 x{k}"),
    Command::Reset => String::from("归零"),
};
\`\`\`

> [!WARN] 不要随手写 \`_ => {}\`
> 除非真的有意忽略未来新增的所有变体，否则显式列举每个枚举变体，把检查工作交给编译器。

### 实战挑战

给定已定义好的 \`enum Command\`，实现 \`run_commands(start: (i32, i32), cmds: &[Command]) -> (i32, i32)\`：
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
        "理解 Rust 没有 null，一切可能缺失的值都由 Option<T> 显式表达",
        "熟练使用 map、and_then、unwrap_or 与 ? 组合子处理可选值",
        "避免在生产代码中盲目 .unwrap()"
      ],
      hint: "safe_divide 当 b == 0.0 返回 None；find_user_email 遍历 users 找到名字相等的记录并返回其 email（注意用户存在但邮箱为 None 时也应返回 None）。",
      think: {
        question: "为什么标准库用 Option<T> 表达可能为空，而不是允许任何引用为 null？",
        answer: "当函数返回 Option<&str> 时，调用方无法直接把它当 &str 使用，必须显式处理 None 分支。空指针解引用（NullPointerException）从类型系统层面被彻底根除。"
      },
      sources: [
        { title: "Rust std: Option 组合子文档", url: "https://doc.rust-lang.org/std/option/enum.Option.html" }
      ],
      tutorial: `### 显式处理「有值」与「缺失」

\`Option<T>\` 是标准库内置枚举，只有两个变体：\`Some(T)\` 与 \`None\`。

\`\`\`rust
let raw = Some("  rust@forge.dev ");
let domain = raw
    .map(str::trim)
    .and_then(|s| s.split_once('@'))
    .map(|(_, host)| host);
// domain == Some("forge.dev")
\`\`\`

| 常用方法 | 作用 |
| --- | --- |
| \`opt.unwrap_or(default)\` | 为 \`None\` 时提供兜底值 |
| \`opt.map(f)\` | 若为 \`Some(v)\` 则映射为 \`Some(f(v))\` |
| \`opt.and_then(f)\` | 链式串联返回 \`Option\` 的下一步（避免 \`Option<Option<T>>\`） |
| \`opt?\` | 在返回 \`Option\` 的函数中，\`None\` 立即提前返回 |

### 实战挑战

实现下面两个函数：
1. \`safe_divide(a: f64, b: f64) -> Option<f64>\`：当 \`b == 0.0\` 返回 \`None\`，否则返回 \`Some(a / b)\`。
2. \`find_user_domain<'a>(users: &'a [(&str, Option<&'a str>)], name: &str) -> Option<&'a str>\`：在 \`users\` 切片中按 \`name\` 查找用户；若找到、其邮箱存在且包含 \`'@'\`，返回 \`'@'\` 后面的域名部分（例如 \`"alice@rust.org"\` 返回 \`Some("rust.org")\`），否则返回 \`None\`。`,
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
        "区分可恢复错误 Result<T, E> 与不可恢复错误 panic!",
        "设计语义清晰的自定义错误枚举",
        "用 ? 运算符把冗长的错误判断压缩成流畅主路径"
      ],
      hint: "先用 input.split_once(':') 拆成两段（找不到则返回 Err(PortError::MissingColon)），再写一个辅助函数 parse_port 检查非零且可解析为 u16，主函数用 ? 串联。",
      think: {
        question: "同样是把错误向上传递，Rust 的 Result + ? 相比 Java/C++ 的 try-catch 异常机制有什么工程优势？",
        answer: "函数签名直接暴露了“我可能失败，且失败原因只可能是这几种”。每一处可能提前返回的传播点都由肉眼可见的 ? 标出，没有看不见的隐式异常跳转路径。"
      },
      sources: [
        { title: "The Rust Book: 用 Result 处理可恢复错误", url: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html" }
      ],
      tutorial: `### 让错误成为类型系统的一等公民

\`Result<T, E>\` 表示一次可能成功（\`Ok(T)\`）也可能失败（\`Err(E)\`）的操作。借助 \`?\` 运算符，遇到 \`Err\` 会立即返回给调用方，遇到 \`Ok(v)\` 则直接解包出 \`v\`：

\`\`\`rust
fn parse_positive(s: &str) -> Result<u16, PortError> {
    let n: u16 = s.trim().parse().map_err(|_| PortError::InvalidNumber)?;
    if n == 0 {
        return Err(PortError::ZeroPort);
    }
    Ok(n)
}
\`\`\`

> [!TIP] \`.map_err(...)\` 转换底层错误
> 把标准库的 \`ParseIntError\` 映射为你自己的领域错误枚举（如 \`PortError::InvalidNumber\`），上层调用者就能精准 \`match\` 每种业务失败原因。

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
        "构建面向行号的清晰配置错误报告",
        "养成跳过空行与 # 注释行的工程级解析习惯"
      ],
      hint: "遍历 raw.lines().enumerate() 得到 (idx, line)，行号是 idx + 1。先 trim()，空行或以 '#' 开头直接 continue；再用 split_once('=') 拆出 key 和 val，按字段名填入结构体或返回对应 ConfigError。",
      think: {
        question: "在解析多行文本时，为什么用 (usize, ConfigError) 带上 1-based 行号比只返回 ConfigError 好得多？",
        answer: "真实配置文件往往有上百行，带着精确行号的错误类型让排障一步到位，且不需要把行号拼接进难以单元测试的纯字符串里。"
      },
      sources: [
        { title: "Rust std: str::lines", url: "https://doc.rust-lang.org/std/primitive.str.html#method.lines" }
      ],
      tutorial: `### 阶段 3 综合实战：写一个像模像样的配置解析器

解析类似 \`.env\` / \`INI\` 的键值配置，是后端与 CLI 程序的日常场景：

\`\`\`text
# 服务配置
host = 127.0.0.1
port = 8080
debug = true
\`\`\`

通过把「合法配置」建模为 \`AppConfig\`、把「每一种失败」建模为 \`ConfigError\`，整套解析逻辑没有任何 \`unwrap()\`，却异常干净易读。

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
      estimatedMinutes: 13,
      verifyMode: "test",
      goals: [
        "熟练使用 Vec::with_capacity、HashSet 辅助去重与 retain 原地过滤",
        "理解 String 底层是 UTF-8 字节 Vec，用 .chars() 安全按字符操作",
        "掌握预分配容量减少堆重分配的意识"
      ],
      hint: "compact_unique 用 HashSet 记录已见元素（seen.insert(x) 返回 true 表示首次出现）；reverse_chars 直接用 s.chars().rev().collect()。",
      think: {
        question: "标准库自带 Vec::dedup()，为什么本题不能直接用 dedup() 去重？",
        answer: "Vec::dedup() 只移除相邻的重复元素（如 [1, 1, 2, 1] 会变成 [1, 2, 1]）。如果要保留首次出现顺序并全局去重，结合 HashSet::insert 是 O(n) 的最优做法。"
      },
      sources: [
        { title: "The Rust Book: 常见集合 Vec 与 String", url: "https://doc.rust-lang.org/book/ch08-01-vectors.html" }
      ],
      tutorial: `### 高效驾驭 \`Vec<T>\` 与 UTF-8 \`String\`

\`Vec<T>\` 在堆上连续存储元素，与 \`HashSet\` 搭配可以线性时间完成去重；而反转多字节 Unicode 字符串时，必须通过 \`.chars()\` 逐字符反转，绝不能按字节反转（会破坏 UTF-8 编码）：

\`\`\`rust
use std::collections::HashSet;

let mut seen = HashSet::new();
let mut out = Vec::with_capacity(nums.len());
for &n in nums {
    if seen.insert(n) {
        out.push(n);
    }
}
\`\`\`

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
          id: "case_reverse_utf8",
          title: "中英文 UTF-8 安全反转",
          preview: 'reverse_chars("你好Rust") == "tsuR好你"',
          code: 'assert_eq!(reverse_chars("你好Rust"), "tsuR好你");\nassert_eq!(reverse_chars(""), "");'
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
        "用 entry(key).or_insert(0) 单次哈希查找完成插入或累加",
        "理解 HashMap 迭代顺序无保证，需要稳定输出时应显式排序",
        "写出词频统计与高频词 Tie-break 排序"
      ],
      hint: "word_frequency 把每个空白分词转小写后 *map.entry(word).or_insert(0) += 1；top_word 把词频转为 Vec 后按 (b.1.cmp(&a.1), a.0.cmp(&b.0)) 排序取首个。",
      think: {
        question: "为什么 Rust 的 HashMap 默认采用 SipHash 哈希算法，导致每次运行遍历顺序都不同？",
        answer: "随机种子 + SipHash 可以防御 HashDoS（哈希碰撞拒绝服务攻击）。同时也提醒开发者：业务逻辑绝不应依赖 HashMap 的迭代顺序，需要有序输出时应使用 BTreeMap 或显式 sort。"
      },
      sources: [
        { title: "The Rust Book: HashMap 哈希映射", url: "https://doc.rust-lang.org/book/ch08-03-hash-maps.html" }
      ],
      tutorial: `### 优雅的 \`Entry\` API

在许多语言里，写词频统计要先 \`contains_key\` 再 \`get_mut\` / \`insert\`（做两次哈希查找）。Rust 的 \`entry\` API 只需一次查找：

\`\`\`rust
use std::collections::HashMap;

let mut freq: HashMap<String, usize> = HashMap::new();
for word in text.split_whitespace() {
    *freq.entry(word.to_lowercase()).or_insert(0) += 1;
}
\`\`\`

> [!TIP] 稳定决胜规则（Tie-breaker）
> 找出现次数最多的词时，如果两个词频次相同，按**字典序更小者优先**（\`cmp\` 组合），结果就能在任何平台、任何哈希种子下 100% 确定。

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
        "编写零运行期开销（单态化）的泛型函数与泛型结构体",
        "用 Trait Bound（如 T: PartialOrd）表达类型必须具备的能力",
        "掌握仅在满足特定 Trait 时才生效的条件 impl 块"
      ],
      hint: "largest 返回切片中最大元素的引用 &T，无需 T: Copy；Pair<T>::ordered(self) 可以在 impl<T: PartialOrd> Pair<T> 块里实现，若 self.first <= self.second 返回 self，否则交换。",
      think: {
        question: "Rust 泛型在运行期会有装箱或虚表开销吗？",
        answer: "不会。编译器会在编译期对泛型做单态化（Monomorphization），为每个具体用到的类型（如 i32、&str）生成特化机器码，性能与手写具体类型完全一致。"
      },
      sources: [
        { title: "The Rust Book: 泛型数据类型", url: "https://doc.rust-lang.org/book/ch10-01-syntax.html" }
      ],
      tutorial: `### 零成本泛型 + 精准能力约束

在 Rust 中，泛型参数默认什么能力都没有——你必须用 **Trait Bound** 显式声明「我需要这个类型能比较 / 能克隆 / 能打印」：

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

注意返回值是 \`Option<&T>\` 而非 \`Option<T>\`：借用引用让我们无需要求 \`T: Copy\`，连 \`String\` 切片也能直接复用！

### 条件 \`impl\` 块

\`\`\`rust
struct Pair<T> { first: T, second: T }

impl<T: PartialOrd> Pair<T> {
    fn max(&self) -> &T {
        if self.first >= self.second { &self.first } else { &self.second }
    }
}
\`\`\`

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
          title: "同时适配整数、字符串与空切片",
          preview: 'largest(&[10,42,7])==Some(&42), largest(&["a","z"])==Some(&"z")',
          code: 'assert_eq!(largest(&[10, 42, 7]), Some(&42));\nlet words = vec![String::from("alpha"), String::from("rust"), String::from("go")];\nassert_eq!(largest(&words), Some(&String::from("rust")));\nassert_eq!(largest::<i32>(&[]), None);'
        },
        {
          id: "case_pair_ordered",
          title: "Pair<T>::ordered 升序规整",
          preview: 'Pair::new(9, 3).ordered() == Pair::new(3, 9)',
          code: 'assert_eq!(Pair::new(9, 3).ordered(), Pair::new(3, 9));\nassert_eq!(Pair::new("a", "b").ordered(), Pair::new("a", "b"));\nassert_eq!(Pair::new("z", "c").ordered(), Pair::new("c", "z"));'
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
        "定义共享行为契约 trait，并编写依赖必需方法的默认方法",
        "区分静态分发（impl Trait / 泛型）与动态分发（&dyn Trait）",
        "把不同具体类型放进同一个 &[&dyn Priceable] 切片统一汇总"
      ],
      hint: "Priceable 提供默认方法 final_price(&self) -> u32，默认直接返回 self.base_price()；CouponItem 重写 final_price 用 saturating_sub(self.discount) 防止下溢。",
      think: {
        question: "什么时候该用静态分发 <T: Priceable>，什么时候必须用动态分发 &dyn Priceable？",
        answer: "当集合里全是同一种类型、追求极致内联性能时用泛型静态分发；当一个 Vec 或切片需要混合存放 Book、Course 等多种不同具体类型时，就需要使用 Trait 对象（&dyn Trait 或 Box<dyn Trait>）进行动态分发。"
      },
      sources: [
        { title: "The Rust Book: Trait 定义共享行为", url: "https://doc.rust-lang.org/book/ch10-02-traits.html" }
      ],
      tutorial: `### 用 Trait 组合代替传统继承

Rust 用 \`trait\` 定义行为接口，还可以为方法提供默认实现：

\`\`\`rust
trait Priceable {
    fn base_price(&self) -> u32;
    fn final_price(&self) -> u32 {
        self.base_price() // 默认无折扣
    }
}
\`\`\`

当需要把不同类型装进同一个购物清单一起算总价时，用 Trait 对象切片 \`&[&dyn Priceable]\` 即可多态遍历：

\`\`\`rust
fn total_price(items: &[&dyn Priceable]) -> u32 {
    items.iter().map(|item| item.final_price()).sum()
}
\`\`\`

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
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "理解生命周期标注不会延长存活期，而是向编译器描述多个引用之间的关系",
        "掌握双输入引用函数 longest<'a> 的标注写法",
        "学会定义持有引用的零拷贝结构体 struct Excerpt<'a>"
      ],
      hint: "longest 比较 x.chars().count() >= y.chars().count()（注意按字符数而不是字节数，中英文都准）；Excerpt::first_sentence 用 text.split('.').next().unwrap_or(\"\").trim()。",
      think: {
        question: "既然编译期必须检查生命周期，为什么前 19 章写 fn first_word(s: &str) -> &str 时不用写 'a？",
        answer: "Rust 内置了三条生命周期省略规则（Lifetime Elision Rules）：当函数只有一个输入引用参数，或方法带有 &self / &mut self 时，编译器能自动推导出返回引用的生命周期，只有存在多个输入引用且歧义无法消解时才需要显式标注 'a。"
      },
      sources: [
        { title: "The Rust Book: 用生命周期确保引用有效", url: "https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html" }
      ],
      tutorial: `### 生命周期 \`'a\` 到底在表达什么？

当函数接收两个切片引用并返回其中一个时，编译器不知道返回引用来自 \`x\` 还是 \`y\`。标注 \`'a\` 的意思是：**返回引用的有效范围不会超过 \`x\` 和 \`y\` 中较短的那一个**。

\`\`\`rust
fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.chars().count() >= y.chars().count() { x } else { y }
}
\`\`\`

### 持有引用的结构体

当结构体不拷贝字符串、而是直接借用外部文本时，需要把 \`'a\` 声明在结构体名后，确保结构体实例绝不会比它借用的文本活得更久：

\`\`\`rust
struct Excerpt<'a> {
    part: &'a str,
}
\`\`\`

### 实战挑战

实现以下两项零拷贝生命周期练习：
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
      estimatedMinutes: 14,
      verifyMode: "test",
      goals: [
        "写出简洁的闭包表达式 |x| ... 并理解环境变量自动捕获",
        "区分 Fn（不可变借用）、FnMut（可变借用）与 FnOnce（消费所有权）",
        "编写接收闭包参数的高阶函数"
      ],
      hint: "apply_twice 直接返回 f(f(x))；count_matching 遍历 items，对满足 predicate(item) 的计数累加；accumulate_with 用 FnMut 可变回调遍历切片。",
      think: {
        question: "为什么函数指针 fn(i32) -> i32 能直接传给期望 F: Fn(i32) -> i32 的泛型参数，反过来带环境捕获的闭包却不能传给 fn(i32) -> i32？",
        answer: "普通函数不捕获任何外部状态，自动实现了 Fn / FnMut / FnOnce 三个 Trait；而捕获了外部变量的闭包其实是一个匿名的结构体，大小不为零，无法退化成裸函数指针。"
      },
      sources: [
        { title: "The Rust Book: 闭包捕获环境", url: "https://doc.rust-lang.org/book/ch13-01-closures.html" }
      ],
      tutorial: `### 三种闭包 Trait 层次

Rust 编译器根据闭包内部如何使用外部变量，自动为其实现最宽松的 Trait：

| Trait | 捕获方式 | 可调用次数 | 典型场景 |
| --- | --- | --- | --- |
| \`Fn\` | 不可变借用 \`&T\` | 任意多次 | 过滤断言、只读映射 |
| \`FnMut\` | 可变借用 \`&mut T\` | 任意多次（需 \`mut\`） | 累加器、状态更新回调 |
| \`FnOnce\` | 夺走所有权（\`move\`） | 至少一次（可能仅一次） | 线程入口 \`thread::spawn\`、延迟消费 |

\`\`\`rust
fn apply_twice<F>(x: i32, f: F) -> i32
where
    F: Fn(i32) -> i32,
{
    f(f(x))
}
\`\`\`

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
        "理解迭代器是惰性的（lazy），必须由消费者（sum / collect / fold）驱动求值",
        "熟练组合 filter_map、map、filter、sum 与 fold",
        "用声明式迭代器链替代繁琐的手动临时容器"
      ],
      hint: "sum_valid_squares 用 items.iter().filter_map(|s| s.trim().parse::<i64>().ok()).filter(|&n| n > 0).map(|n| n * n).sum()；group_by_first_char 用 fold 或 for 搭配 HashMap::entry。",
      think: {
        question: "一长串 .iter().filter_map(...).filter(...).map(...).sum() 会像某些脚本语言那样每一步都分配一个中间数组吗？",
        answer: "完全不会！Rust 迭代器适配器在编译期会融合成一层紧致的机器码循环，零中间堆分配，性能与手写底层循环持平甚至更快（往往能消除边界检查）。"
      },
      sources: [
        { title: "The Rust Book: 用迭代器处理元素序列", url: "https://doc.rust-lang.org/book/ch13-02-iterators.html" }
      ],
      tutorial: `### 声明式、零中间分配的数据管线

在 Rust 里，解析并汇总一组杂乱字符串只需一条优雅的迭代器链：

\`\`\`rust
let total: i64 = items
    .iter()
    .filter_map(|s| s.trim().parse::<i64>().ok())
    .filter(|&n| n > 0)
    .map(|n| n * n)
    .sum();
\`\`\`

- \`filter_map\` 一步完成「尝试转换 + 丢弃 \`None\`」，非常适合清洗含脏数据的输入。
- \`fold\` 可以把任意序列规约成聚合值（如 \`HashMap\`）。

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
          id: "case_group_lengths",
          title: "中英文字符长度分组计数",
          preview: '["rust", "go", "safe", "你好", ""] => {4: 2, 2: 2}',
          code: 'let m = group_lengths(&["rust", "go", "safe", "你好", ""]);\nassert_eq!(m.get(&4), Some(&2));\nassert_eq!(m.get(&2), Some(&2));\nassert_eq!(m.len(), 2);'
        }
      ]
    },
    {
      id: 23,
      stage: 5,
      title: "Newtype 封装、TryFrom 与 Display",
      difficulty: "进阶",
      estimatedMinutes: 15,
      verifyMode: "test",
      goals: [
        "用单字段元组结构体（Newtype）在类型层保证业务不变量",
        "实现标准库转换 Trait：TryFrom<&str>",
        "实现 std::fmt::Display 让自定义类型融入 println! 与 .to_string()"
      ],
      hint: "在 TryFrom<&str> 中检查：trim 后不能包含空白，用 split_once('@') 拆分出的 user 非空，且 domain 包含 '.' 且首尾不能是 '.'（如 !domain.starts_with('.') && !domain.ends_with('.')）。",
      think: {
        question: "为什么很多高可靠 Rust 项目会专门定义 struct Email(String)，而不直接到处传 String？",
        answer: "这叫「Parse, don't validate（解析而非反复校验）」。一旦输入通过 TryFrom 成功构造成 Email，类型系统就担保它一定合法——下游函数直接收 Email 即可，无需在每个接口重复做格式检查。"
      },
      sources: [
        { title: "Rust by Example: TryFrom 与 Display", url: "https://doc.rust-lang.org/rust-by-example/conversion/try_from_try_into.html" }
      ],
      tutorial: `### 用类型系统守住业务不变量（Newtype 模式）

把原始 \`String\` 包装进私有的单字段结构体 \`struct Email(String)\`，只开放带校验的 \`TryFrom<&str>\` 构造入口，就能确保程序里绝不存在非法邮箱：

\`\`\`rust
use std::fmt;

#[derive(Debug, PartialEq)]
struct Email(String);

impl fmt::Display for Email {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}
\`\`\`

实现 \`fmt::Display\` 后，\`Email\` 会自动获得 \`.to_string()\` 方法，也可以直接放进 \`println!("{email}")\`。

### 实战挑战

为 \`struct Email(String)\` 实现：
1. \`TryFrom<&str>\`（\`type Error = EmailError;\`）：
   - 先去除首尾空白；若内部包含任意空白字符，返回 \`Err(EmailError::HasWhitespace)\`。
   - 必须恰好包含一个 \`'@'\`（提示：拆出 \`local\` 与 \`domain\` 后检查 \`!domain.contains('@')\`），且 \`local\` 非空；否则返回 \`Err(EmailError::InvalidFormat)\`。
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
        "用 Box<T> 在堆上分配递归数据结构（如链表与树）",
        "理解 Rc<T> 引用计数实现单线程多所有者共享",
        "用 RefCell<T> 实现内部可变性（在不可变引用 &self 下安全修改状态）"
      ],
      hint: "IntList::from_slice 可以反向遍历 slice.iter().rev() 不断包一层 IntList::Cons(x, Box::new(acc))；CallCounter 用 self.count.set(self.count.get() + 1) 或 RefCell::borrow_mut()。",
      think: {
        question: "为什么递归枚举 enum IntList { Cons(i32, IntList), Nil } 直接写会编译失败，套上 Box<IntList> 就可以了？",
        answer: "编译器必须在编译期算出每个类型的精确栈大小。直接自嵌套会导致大小无限递归（E0072）；而 Box<IntList> 在栈上只是一个固定宽度指针，大小立刻确定。"
      },
      sources: [
        { title: "The Rust Book: 智能指针 Box / Rc / RefCell", url: "https://doc.rust-lang.org/book/ch15-00-smart-pointers.html" }
      ],
      tutorial: `### 何时需要三大智能指针？

| 智能指针 | 核心职责 | 借用检查时机 |
| --- | --- | --- |
| \`Box<T>\` | 堆分配、打破递归类型无限大小、封装 \`dyn Trait\` | 编译期 |
| \`Rc<T>\` | 单线程多所有者共享（克隆只增引用计数，不深拷贝） | 编译期（只读） |
| \`RefCell<T>\` | 内部可变性：对外保持 \`&self\`，内部按需 \`borrow_mut()\` | 运行期（违反规则会 panic） |

\`\`\`rust
use std::cell::RefCell;

struct Logger {
    entries: RefCell<Vec<String>>,
}
impl Logger {
    fn record(&self, msg: &str) {
        self.entries.borrow_mut().push(msg.to_string());
    }
}
\`\`\`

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
      estimatedMinutes: 16,
      verifyMode: "test",
      goals: [
        "用 std::thread::spawn + move 闭包把数据所有权安全移入子线程",
        "用 mpsc::channel 消息通道汇总多线程计算结果",
        "理解 Send / Sync 如何让编译期拦截数据竞争"
      ],
      hint: "为每个分块创建 tx.clone() 并通过 thread::spawn(move || { let s: i64 = chunk.into_iter().map(i64::from).sum(); tx_i.send(s).unwrap(); }) 发送；主线程记得 drop(tx) 后再遍历 rx 累加！",
      think: {
        question: "为什么不能把 Rc<RefCell<T>> 放进 thread::spawn，而必须换成 Arc<Mutex<T>>？",
        answer: "Rc 的引用计数是非原子加减，多线程同时克隆会破坏计数，因此 Rc 没有实现 Send；Arc 使用原子计数，Mutex 保证互斥加锁，编译器通过 Send/Sync Trait 强制你选对线程安全版本。"
      },
      sources: [
        { title: "The Rust Book: 无畏并发", url: "https://doc.rust-lang.org/book/ch16-00-concurrency.html" }
      ],
      tutorial: `### 编译期守护的无畏并发

Rust 用同一套所有权规则解决并发安全问题——**能在编译期拦截的数据竞争，绝不留到线上偶发崩溃**。

两种经典并发协作模式：
1. **消息传递（\`mpsc\` 通道）**：「不要通过共享内存来通信，而要通过通信来共享内存。」
2. **共享状态（\`Arc<Mutex<T>>\`）**：多线程持有同一把原子计数锁。

\`\`\`rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
let tx1 = tx.clone();
thread::spawn(move || {
    tx1.send(42).unwrap();
});
drop(tx); // 释放主线程持有的发送端，确保 rx 迭代能够正常结束
let total: i32 = rx.into_iter().sum();
\`\`\`

> [!WARN] 别忘了 \`drop(tx)\`
> \`for val in rx\` 会一直阻塞直到**所有** \`Sender\` 都被销毁。如果不手动 \`drop(tx)\`，主线程自己握着原始发送端不放，就会永远卡住死等！

### 实战挑战

实现以下两个多线程函数：
1. \`parallel_sum(chunks: Vec<Vec<i32>>) -> i64\`：为每个非空分块启动工作线程并行求和，使用 \`mpsc::channel\`（或 \`thread::spawn\` + \`join\`）安全汇总所有元素的 \`i64\` 总和。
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
          id: "case_shared_counter",
          title: "Arc<Mutex<usize>> 多线程精确累加",
          preview: "shared_counter(4, 250) == 1000",
          code: "assert_eq!(shared_counter(4, 250), 1000);\nassert_eq!(shared_counter(0, 100), 0);"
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
        "为自定义结构体实现标准库 Iterator Trait（type Item 与 fn next）",
        "体会只需实现一个 next() 就免费解锁全部 70+ 个迭代器适配器方法",
        "正确处理步长为 0、越界与整数溢出边界"
      ],
      hint: "StepRange 维护 current、end、step；next 中若 self.step == 0 || self.current >= self.end 返回 None，否则记下 val = self.current，用 self.current = self.current.saturating_add(self.step) 推进并返回 Some(val)。",
      think: {
        question: "只写了一个 fn next(&mut self) -> Option<Self::Item>，为什么我们的 StepRange 立刻就能调用 .filter()、.take()、.zip() 和 .sum()？",
        answer: "因为标准库的 Iterator Trait 为这几十个组合子都写了默认实现，它们底层全部只依赖你提供的唯一必需方法 next()——这是 Rust Trait 设计的典范。"
      },
      sources: [
        { title: "Rust std: trait Iterator", url: "https://doc.rust-lang.org/std/iter/trait.Iterator.html" }
      ],
      tutorial: `### 实现一个方法，解锁整个标准库迭代器生态

\`\`\`rust
struct Countdown {
    current: u32,
}

impl Iterator for Countdown {
    type Item = u32;
    fn next(&mut self) -> Option<Self::Item> {
        if self.current == 0 {
            return None;
        }
        let val = self.current;
        self.current -= 1;
        Some(val)
    }
}
\`\`\`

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
        "把枚举解析、容错统计与 HashMap 聚合组合成真实后端工具",
        "优雅区分合法日志与损坏行（skipped_lines）而不中断整体分析",
        "计算全局错误数、平均耗时及每个服务的请求统计"
      ],
      hint: "每行格式为 \"[LEVEL] service latency_ms\"（空白分隔 3 段）。先校验第 1 段是 \"[INFO]\" / \"[WARN]\" / \"[ERROR]\"，第 3 段去掉后缀 \"ms\" 后解析为 u64；任何不合法的行累加 skipped_lines 即可。",
      think: {
        question: "日志分析工具遇到格式损坏的脏行时，为什么选择记录 skipped_lines 并继续，而不是遇到第一条坏行就直接返回 Err？",
        answer: "生产日志往往包含截断行或第三方非标输出，部分容错统计比整体崩溃实用得多——同时显式暴露 skipped_lines 数量，确保数据质量问题不会被静默掩盖。"
      },
      sources: [
        { title: "Rust std: str::strip_suffix", url: "https://doc.rust-lang.org/std/primitive.str.html#method.strip_suffix" }
      ],
      tutorial: `### 解析并聚合真实服务日志

假设服务端产生的简化请求日志每行格式如下：

\`\`\`text
[INFO] auth 24ms
[ERROR] billing 310ms
[WARN] search 88ms
corrupted line here
\`\`\`

我们要把它分析成结构化的 \`LogReport\`：统计总有效条数、\`ERROR\` 数量、被跳过的损坏行数、各服务请求次数以及所有有效请求的整数平均耗时（向下取整）。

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
        "综合运用结构体封装、枚举状态机、自定义错误与 Result 传播",
        "用 BTreeMap 维护按 ID 稳定有序的内存任务存储",
        "支持按状态统计与按标签零拷贝过滤查询"
      ],
      hint: "TaskEngine 用 next_id: u32（从 1 起）和 tasks: BTreeMap<u32, Task> 存储任务；advance 按 Todo -> Doing -> Done 流转，已 Done 时返回 Err(TaskError::AlreadyDone)；by_tag 返回 Vec<&Task> 并借用 self 生命周期。",
      think: {
        question: "为什么结课引擎选择 BTreeMap<u32, Task> 而不是 HashMap<u32, Task>？",
        answer: "BTreeMap 按键（任务 ID）天然有序，by_tag 或列表导出时无需每次重新排序，遍历结果天生确定；同时查询复杂度 O(log n) 在内存级任务看板中开销极低。"
      },
      sources: [
        { title: "Rust std: BTreeMap", url: "https://doc.rust-lang.org/std/collections/struct.BTreeMap.html" }
      ],
      tutorial: `### 结课综合项目：打造 TaskForge 任务引擎

最后一章把全课程的核心积木拼成一个完整的内存任务管理内核——涵盖**所有权、借用、枚举状态机、\`Result\` 错误建模、有序集合 \`BTreeMap\` 与迭代器过滤**：

\`\`\`text
Todo  --advance-->  Doing  --advance-->  Done  --advance-->  Err(AlreadyDone)
\`\`\`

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
5. \`by_tag(&self, tag: &str) -> Vec<&Task>\`：忽略大小写匹配包含该标签的所有任务引用，按任务 ID 升序返回。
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
        }
      ]
    }
  ];
})();
