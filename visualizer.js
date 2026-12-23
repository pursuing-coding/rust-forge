// Interactive Rust Memory, Ownership, Borrowing & Concurrency Step-Through Visualizer
const RustVisualizer = (() => {
  const SCENES = {
    // Stage 1 (Ch 1): Compile-time macro & zero-cost binary pipeline
    compile_pipeline: {
      badge: "编译流水线",
      title: "从 main.rs 源码到零开销原生程序",
      code: [
        "fn main() {",
        '    let lang = "Rust";',
        '    println!("你好，{}！", lang); // 编译期校验占位符与参数',
        "}"
      ],
      steps: [
        {
          line: 1,
          note: "可执行程序固定从 fn main() 入口启动，花括号 {} 界定主函数作用域。",
          stack: [
            { id: "s1", name: "fn main()", type: "程序入口", val: "进入主栈帧", state: "active", tag: "入口" }
          ],
          heap: [
            { id: "h1", title: "rustc 编译器检查", cells: ["语法树", "类型推导", "借用检查"], state: "static" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "编译期" }]
        },
        {
          line: 2,
          note: "字符串字面量 \"Rust\" 存放在只读静态区，lang 是指向它的不可变切片引用 &str。",
          stack: [
            { id: "s1", name: "lang", type: "&str", val: 'ptr -> "Rust" | len:4', state: "borrow", tag: "不可变" }
          ],
          heap: [
            { id: "h1", title: "静态只读区 (.rodata)", cells: ["R", "u", "s", "t"], state: "borrow" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "&str" }]
        },
        {
          line: 3,
          note: "println! 带感叹号表示宏：编译期就会检查 {} 个数与参数类型是否完全匹配，零运行期格式错误。",
          stack: [
            { id: "s1", name: "println! 宏", type: "编译期展开", val: '检查 1 个 {} == lang', state: "mut", tag: "零漏洞" }
          ],
          heap: [
            { id: "h1", title: "标准输出 (stdout)", cells: ['"你好，Rust！\\n"'], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "mut", label: "安全输出" }]
        },
        {
          line: 4,
          note: "离开 main() 作用域，所有栈帧与资源自动清理，程序以状态码 0 干净退出。",
          stack: [
            { id: "s1", name: "进程退出", type: "exit code 0", val: "自动 Drop 清理完毕", state: "active", tag: "完成 ✓" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 1 (Ch 4–5): Expressions vs Statements & Tail Return
    expr_eval: {
      badge: "表达式求值",
      title: "if 表达式求值与函数尾返回（分号之差）",
      code: [
        'let tag = if score >= 60 { "pass" } else { "fail" };',
        "fn double(n: i32) -> i32 {",
        "    n * 2      // ✅ 无分号：作为表达式直接返回 i32",
        "//  n * 2;     // ❌ 加分号：变成语句，块类型为 () -> E0308"
      ],
      steps: [
        {
          line: 1,
          note: "在 Rust 中 if 是表达式而非纯语句：两个分支都产出 &str，求值后直接绑定给 tag。",
          stack: [
            { id: "s1", name: "if score >= 60", type: "条件分支", val: '分支产出 "pass"', state: "active", tag: "表达式" },
            { id: "s2", name: "tag", type: "&str", val: '"pass"', state: "borrow", tag: "已绑定" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "函数签名明确契约：接收 i32 参数，承诺最终产出 i32 返回值。",
          stack: [
            { id: "s1", name: "参数 n", type: "i32", val: "21", state: "normal", tag: "输入" },
            { id: "s2", name: "返回契约", type: "-> i32", val: "等待尾表达式求值", state: "active", tag: "强类型" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "函数体最后一行不写分号，n * 2 直接作为整个代码块的求值结果 42 返回，简洁地道。",
          stack: [
            { id: "s1", name: "尾表达式 n * 2", type: "i32", val: "42 (无分号)", state: "borrow", tag: "匹配 -> i32" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "一旦在末行多写分号 ;，求值结果被丢弃、函数块类型退化为单元类型 ()，rustc 立即报 E0308 提醒。",
          stack: [
            { id: "s1", name: "语句 n * 2;", type: "()", val: "期望 i32，实际 ()", state: "error", tag: "E0308" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 3 (Ch 11): Struct & Method Receivers (&self / &mut self / self)
    struct_methods: {
      badge: "方法接收者",
      title: "struct + impl：&self、&mut self 与 self 权限对比",
      code: [
        "let mut acc = BankAccount::new(\"Ada\", 100);",
        "let bal = acc.balance();   // &self 只读借用，不改变账户",
        "acc.deposit(50);           // &mut self 可变借用，原地入账",
        "// fn close(self) 会消费 acc 所有权，调用后原变量失效"
      ],
      steps: [
        {
          line: 1,
          note: "BankAccount::new 关联函数在栈上构造结构体，owner 指向堆文本，balance 内联在栈上。",
          stack: [
            { id: "s1", name: "mut acc", type: "BankAccount", val: "owner | balance: 100", state: "mut", tag: "完整所有权" }
          ],
          heap: [
            { id: "h1", title: "owner String", cells: ["A", "d", "a"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        },
        {
          line: 2,
          note: "balance(&self) 借入不可变引用：只读取 self.balance 返回 100，调用后 acc 原封不动。",
          stack: [
            { id: "s1", name: "acc", type: "BankAccount", val: "balance: 100", state: "normal", tag: "只读借出" },
            { id: "s2", name: "balance(&self)", type: "-> i64", val: "返回 100", state: "borrow", tag: "&self" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "deposit(&mut self, 50) 独占借出可变引用，安全校验 amount > 0 后原地将余额更新为 150。",
          stack: [
            { id: "s1", name: "acc", type: "BankAccount", val: "balance: 100 -> 150", state: "mut", tag: "&mut self" }
          ],
          heap: [
            { id: "h1", title: "owner String", cells: ["A", "d", "a"], state: "mut" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "mut", label: "原地更新" }]
        },
        {
          line: 4,
          note: "若方法签名写作 self（无 &），则会接管并消费原结构体，适合「关闭账户」「状态机流转」等单向转换。",
          stack: [
            { id: "s1", name: "原 acc", type: "已消费", val: "所有权移入 close(self)", state: "moved", tag: "Moved" },
            { id: "s2", name: "新状态 / 结清凭证", type: "返回值", val: "不可再重复操作旧账户", state: "active", tag: "类型防重" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 3 (Ch 13): Option<T> Null-Safety & Short-Circuit Chain
    option_chain: {
      badge: "空值安全",
      title: "Option<T> 链式解包与 ? 零开销短路（告别 Null）",
      code: [
        'let (_, email) = users.iter().find(|(u, _)| *u == name)?;',
        "let (_, domain) = (*email)?.split_once('@')?;",
        "if domain.is_empty() { return None; }",
        "Some(domain) // 仅在全链路非空时产出 Some(&str)"
      ],
      steps: [
        {
          line: 1,
          note: "users.iter().find(...) 返回 Option<&(&str, Option<&str>)>：找不到用户时 ? 直接短路返回 None，绝不解引用空指针。",
          stack: [
            { id: "s1", name: "find(name)", type: "Option<&_>", val: 'Some(("ada", Some(...)))', state: "active", tag: "命中 Some" }
          ],
          heap: [
            { id: "h1", title: "Option<&T> 内存布局", cells: ["非空=指针", "None=0x0", "0 字节开销"], state: "static" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "Niche 优化" }]
        },
        {
          line: 2,
          note: "对嵌套的 email: Option<&str> 再做一次 ?，接着调用 split_once('@') 零拷贝切出域名切片；若邮箱为 None 或缺少 '@' 会立刻短路。",
          stack: [
            { id: "s1", name: "*email", type: "Option<&str>", val: 'Some("ada@rust.org")', state: "borrow", tag: "解包成功" },
            { id: "s2", name: "split_once('@')", type: "Option<(&str,&str)>", val: '("ada", "rust.org")', state: "borrow", tag: "零拷贝切片" }
          ],
          heap: [
            { id: "h1", title: "原始邮箱切片", cells: ["ada", "@", "rust.org"], state: "borrow" }
          ],
          arrows: [{ from: "s2", to: "h1", kind: "borrow", label: "指向后半段" }]
        },
        {
          line: 3,
          note: "边界防御：即使输入是 \"a@\" 也能通过 split_once，但 domain 为空串——显式拦截并返回 None。",
          stack: [
            { id: "s1", name: "domain", type: "&str", val: '"rust.org" (非空)', state: "active", tag: "通过校验" },
            { id: "s2", name: '反例 "a@"', type: 'domain == ""', val: "提前返回 None", state: "error", tag: "拦截空域名" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "最终产出 Some(\"rust.org\")；调用方在拿到结果前，编译器强制要求显式处理 None 分支。",
          stack: [
            { id: "s1", name: "返回值", type: "Option<&'a str>", val: 'Some("rust.org")', state: "borrow", tag: "类型安全 ✓" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 5 (Ch 21): Closure Capture & Fn / FnMut / FnOnce
    closures_capture: {
      badge: "闭包捕获",
      title: "匿名闭包结构体：&T (Fn)、&mut T (FnMut) 与 move",
      code: [
        "let limit = 5;",
        "let pred = |&n: &i32| n > limit;   // 自动只读借用 -> Fn",
        "let mut sum = 0; let mut acc = |x| sum += x; // -> FnMut",
        "fn make_adder(delta: i32) -> impl Fn(i32) -> i32 { move |n| n + delta }"
      ],
      steps: [
        {
          line: 1,
          note: "每个闭包都会被编译器生成为独一无二的匿名结构体，结构体字段就是它从外层环境捕获的变量。",
          stack: [
            { id: "s1", name: "limit", type: "i32", val: "5", state: "normal", tag: "外层变量" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "pred 只读取 limit，编译器按最小权限捕获 &limit——因此 pred 实现 Fn，可被安全并发、多次调用。",
          stack: [
            { id: "s1", name: "limit", type: "i32", val: "5", state: "normal", tag: "只读借出" },
            { id: "s2", name: "pred 匿名结构体", type: "impl Fn", val: "字段: { limit: &i32 }", state: "borrow", tag: "Fn (&self)" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "acc 需要修改外层 sum，编译器自动捕获 &mut sum，因此 acc 实现 FnMut（调用前变量本身必须标 mut）。",
          stack: [
            { id: "s1", name: "mut sum", type: "i32", val: "0 -> 持续累加", state: "mut", tag: "被可变借用" },
            { id: "s2", name: "mut acc", type: "impl FnMut", val: "字段: { sum: &mut i32 }", state: "mut", tag: "FnMut (&mut self)" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "返回逃逸闭包必须加 move 接管 delta 所有权；由于闭包体只读 delta 而不消费它，依然实现完整的 Fn！",
          stack: [
            { id: "s1", name: "add5 匿名结构体", type: "impl Fn(i32)->i32", val: "字段: { delta: 5 }", state: "active", tag: "move 但仍是 Fn" }
          ],
          heap: [
            { id: "h1", title: "可无限次调用", cells: ["add5(10)=15", "apply_twice(3)=13"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "自有状态" }]
        }
      ]
    },

    // Stage 5 (Ch 23): Newtype Pattern & Parse, Don't Validate
    newtype_parse: {
      badge: "类型不变量",
      title: "Newtype 模式：入口一次性校验，下游永远可信",
      code: [
        'let raw = "  Ada@Rust.Org ";         // 任意未校验 &str',
        "let email = Email::try_from(raw)?;   // 入口唯一校验闸门",
        "println!(\"{email}\");                 // Display -> ada@rust.org",
        "let host: &str = email.domain();     // 下游无需重复查 '@'"
      ],
      steps: [
        {
          line: 1,
          note: "原始用户输入 &str 可能含前后空白、大小写混杂或根本缺少 '@'，绝不能直接当合法邮箱在业务层流转。",
          stack: [
            { id: "s1", name: "raw", type: "&str", val: '"  Ada@Rust.Org "', state: "mut", tag: "未校验输入" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "Email(String) 隐藏内部字段，强制经由 FromStr / TryFrom 校验：拦空白、查唯一 '@'、验域名并转小写。",
          stack: [
            { id: "s1", name: "TryFrom 闸门", type: "Result<Email, EmailError>", val: "校验通过 -> Ok(Email)", state: "active", tag: "Parse 校验" }
          ],
          heap: [
            { id: "h1", title: "校验规则集", cells: ["无空白", "唯一 '@'", "合法域名"], state: "static" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "一次性把关" }]
        },
        {
          line: 3,
          note: "构造成功后的 Email 在内存布局上与裸 String 完全等价（零额外字节），实现 Display 后直接融入 println!。",
          stack: [
            { id: "s1", name: "email", type: "Email (Newtype)", val: "零成本封装 String", state: "borrow", tag: "合法担保 ✓" }
          ],
          heap: [
            { id: "h1", title: "标准化堆缓冲", cells: ["ada", "@", "rust.org"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        },
        {
          line: 4,
          note: "下游函数只要接收 &Email，编译器即保证它 100% 合法，email.domain() 零拷贝直接切片返回 \"rust.org\"。",
          stack: [
            { id: "s1", name: "host", type: "&str", val: '"rust.org"', state: "borrow", tag: "零拷贝借用" }
          ],
          heap: [
            { id: "h1", title: "标准化堆缓冲", cells: ["ada", "@", "rust.org"], state: "borrow" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "只读切片" }]
        }
      ]
    },

    // Stage 4 (Ch 16–17): Vec & HashMap Entry API
    vec_hashmap: {
      badge: "高频集合",
      title: "HashMap::entry() 单次探针与 Vec 容量模型",
      code: [
        "let mut freq: HashMap<String, usize> = HashMap::new();",
        "for word in text.split_whitespace() {",
        "    *freq.entry(word.to_lowercase()).or_insert(0) += 1;",
        "}"
      ],
      steps: [
        {
          line: 1,
          note: "HashMap 在堆上维护哈希桶表（默认 SipHash 防碰撞攻击），栈上仅存轻量表头指针。",
          stack: [
            { id: "s1", name: "mut freq", type: "HashMap", val: "len: 0", state: "mut", tag: "哈希表" }
          ],
          heap: [
            { id: "h1", title: "Hash Buckets", cells: ["空槽", "空槽", "空槽"], state: "static" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        },
        {
          line: 2,
          note: "首次遇到 \"rust\"：entry() 只做一次哈希定位，发现空槽后由 or_insert(0) 写入初始值 0，再返回 &mut usize。",
          stack: [
            { id: "s1", name: "entry(\"rust\")", type: "Vacant -> &mut 0", val: "单次哈希 +1 => 1", state: "mut", tag: "首次插入" }
          ],
          heap: [
            { id: "h1", title: "Hash Buckets", cells: ["rust: 1", "空槽", "空槽"], state: "mut" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "mut", label: "&mut 槽位" }]
        },
        {
          line: 3,
          note: "再次遇到 \"Rust\"（转小写 \"rust\"）：entry() 直接命中 Occupied 槽位并原地递增，比 contains_key + insert 少一半查找。",
          stack: [
            { id: "s1", name: "entry(\"rust\")", type: "Occupied -> &mut", val: "原地累加 => 2", state: "active", tag: "零二次查找" }
          ],
          heap: [
            { id: "h1", title: "Hash Buckets", cells: ["rust: 2", "go: 1", "空槽"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "O(1) 更新" }]
        }
      ]
    },

    // Stage 1: Immutability, Shadowing & Expressions
    immutability: {
      badge: "绑定模型",
      title: "不可变绑定、mut 与变量遮蔽（Shadowing）",
      code: [
        'let x = "42";          // 绑定 #1：不可变 &str',
        "let x: i32 = x.parse().unwrap(); // 遮蔽：新建绑定 #2",
        "let mut total = x;     // 可变绑定，允许原地修改",
        "total += 8;            // 原地写入新值 50"
      ],
      steps: [
        {
          line: 1,
          note: "栈上创建不可变绑定 x（类型 &str），指向静态只读字面量 \"42\"，不允许重新赋值。",
          stack: [
            { id: "s1", name: "x", type: "&str", val: 'ptr -> "42"', state: "active", tag: "只读" }
          ],
          heap: [
            { id: "h1", title: "只读数据区 (.rodata)", cells: ['"42"'], state: "static" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "&str" }]
        },
        {
          line: 2,
          note: "再次 let x 触发「遮蔽」：并非修改旧变量，而是创建全新绑定并允许改变类型为 i32。",
          stack: [
            { id: "s0", name: "x (旧)", type: "&str", val: "被遮蔽", state: "moved", tag: "隐藏" },
            { id: "s1", name: "x (新)", type: "i32", val: "42", state: "active", tag: "只读" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "i32 实现 Copy，值 42 直接按位复制给可变绑定 mut total，两者栈槽相互独立。",
          stack: [
            { id: "s1", name: "x", type: "i32", val: "42", state: "normal", tag: "只读" },
            { id: "s2", name: "mut total", type: "i32", val: "42", state: "mut", tag: "可写" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "因声明了 mut，total 可安全原地更新为 50；若漏写 mut 编译器会直接抛出 E0384。",
          stack: [
            { id: "s1", name: "x", type: "i32", val: "42", state: "normal", tag: "只读" },
            { id: "s2", name: "mut total", type: "i32", val: "50", state: "mut", tag: "已更新" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 1: Stack Tuple & Bounds-Checked Array
    stack_layout: {
      badge: "栈内存布局",
      title: "定长数组与元组的连续栈帧布局",
      code: [
        "let scores: [i32; 4] = [80, 92, 76, 88];",
        "let first = scores[0]; // 编译期已知长度 4，安全边界检查",
        "let res = (76, 92, 84.0); // 异构元组直接内联在栈上",
        "let (min, max, avg) = res; // 模式解构，零堆分配"
      ],
      steps: [
        {
          line: 1,
          note: "定长数组 [i32; 4] 直接在栈上连续存放 4 × 4 = 16 字节，无需堆分配。",
          stack: [
            { id: "s1", name: "scores", type: "[i32; 4]", val: "[80 | 92 | 76 | 88]", state: "active", tag: "16 B" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "下标访问 scores[0] 在越界时会安全 panic，绝不像 C/C++ 那样静默读脏内存。",
          stack: [
            { id: "s1", name: "scores", type: "[i32; 4]", val: "[80 | 92 | 76 | 88]", state: "normal", tag: "len=4" },
            { id: "s2", name: "first", type: "i32", val: "80", state: "active", tag: "Copy" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "元组将不同类型字段紧密打包进单个栈值，一次返回多项结果同样零堆开销。",
          stack: [
            { id: "s1", name: "scores", type: "[i32; 4]", val: "[80 | 92 | 76 | 88]", state: "normal", tag: "16 B" },
            { id: "s2", name: "res", type: "(i32, i32, f64)", val: "(76, 92, 84.0)", state: "active", tag: "内联" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "模式解构直接把元组各字段拆成具名局部变量 min、max、avg。",
          stack: [
            { id: "s1", name: "min / max", type: "i32", val: "76 / 92", state: "active", tag: "解构" },
            { id: "s2", name: "avg", type: "f64", val: "84.0", state: "active", tag: "解构" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 2: Ownership Move vs Copy
    move_copy: {
      badge: "所有权核心",
      title: "Stack ⇄ Heap：Move 转移所有权 vs Copy",
      code: [
        'let s1 = String::from("rust"); // 栈放胖指针，堆放字节',
        "let s2 = s1;                   // Move！仅拷贝栈头，s1 失效",
        "// println!(\"{s1}\");           // ❌ E0382：禁止使用已移出值",
        "let s3 = s2.clone();           // 显式深拷贝，拥有独立堆块"
      ],
      steps: [
        {
          line: 1,
          note: "String 由栈上三元组 (ptr, len=4, cap=4) 与堆上字节缓冲区组成，s1 是唯一所有者。",
          stack: [
            { id: "s1", name: "s1", type: "String", val: "ptr | len:4 | cap:4", state: "active", tag: "所有者" }
          ],
          heap: [
            { id: "h1", title: "Heap #0x1A", cells: ["r", "u", "s", "t"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        },
        {
          line: 2,
          note: "赋值 let s2 = s1 不复制堆数据，而是把堆所有权移交给 s2，同时编译期作废 s1 以防二次释放。",
          stack: [
            { id: "s1", name: "s1", type: "String", val: "已移出 (Moved)", state: "moved", tag: "失效" },
            { id: "s2", name: "s2", type: "String", val: "ptr | len:4 | cap:4", state: "active", tag: "新所有者" }
          ],
          heap: [
            { id: "h1", title: "Heap #0x1A", cells: ["r", "u", "s", "t"], state: "owned" }
          ],
          arrows: [{ from: "s2", to: "h1", kind: "own", label: "唯一拥有" }]
        },
        {
          line: 3,
          note: "若此刻再读取 s1，借用检查器立即拦截并报 E0382，彻底杜绝释放后使用（Use-after-free）。",
          stack: [
            { id: "s1", name: "s1", type: "String", val: "读取被拒！", state: "error", tag: "E0382" },
            { id: "s2", name: "s2", type: "String", val: "ptr | len:4 | cap:4", state: "normal", tag: "所有者" }
          ],
          heap: [
            { id: "h1", title: "Heap #0x1A", cells: ["r", "u", "s", "t"], state: "owned" }
          ],
          arrows: [
            { from: "s1", to: "h1", kind: "error", label: "禁止访问" },
            { from: "s2", to: "h1", kind: "own", label: "拥有" }
          ]
        },
        {
          line: 4,
          note: "调用 .clone() 会显式分配新堆块 #0x2F，s2 与 s3 各自负责在离开作用域时 Drop 自己的内存。",
          stack: [
            { id: "s2", name: "s2", type: "String", val: "ptr:0x1A | 4/4", state: "normal", tag: "所有者" },
            { id: "s3", name: "s3", type: "String", val: "ptr:0x2F | 4/4", state: "active", tag: "独立副本" }
          ],
          heap: [
            { id: "h1", title: "Heap #0x1A", cells: ["r", "u", "s", "t"], state: "owned" },
            { id: "h2", title: "Heap #0x2F", cells: ["r", "u", "s", "t"], state: "owned" }
          ],
          arrows: [
            { from: "s2", to: "h1", kind: "own", label: "拥有" },
            { from: "s3", to: "h2", kind: "own", label: "拥有" }
          ]
        }
      ]
    },

    // Stage 2: Shared &T vs Exclusive &mut T Borrow Locks
    borrow_locks: {
      badge: "借用锁模型",
      title: "多读共享 (&T) 与一写独占 (&mut T) 互斥机制",
      code: [
        "let mut nums = vec![10, 65, 120];",
        "let r1 = &nums; let r2 = &nums; // ✅ 多个只读借用可共存",
        "let w = &mut nums;              // ⚠️ 写借用要求独占权限",
        "w.push(88);                     // ✅ r1/r2 已停用，安全修改"
      ],
      steps: [
        {
          line: 1,
          note: "nums 拥有堆上的 Vec 缓冲区，初始具备完整的读（R）与写（W）权限。",
          stack: [
            { id: "s1", name: "mut nums", type: "Vec<i32>", val: "ptr | len:3 | cap:4", state: "mut", tag: "R + W" }
          ],
          heap: [
            { id: "h1", title: "Vec Heap", cells: ["10", "65", "120", "·"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        },
        {
          line: 2,
          note: "r1 与 r2 同时借出不可变引用 &nums：多个只读视图并发存在完全安全，期间暂停写权限。",
          stack: [
            { id: "s1", name: "nums", type: "Vec<i32>", val: "冻结写入", state: "normal", tag: "R" },
            { id: "s2", name: "r1, r2", type: "&Vec<i32>", val: "2 个共享读引用", state: "borrow", tag: "共享读" }
          ],
          heap: [
            { id: "h1", title: "Vec Heap", cells: ["10", "65", "120", "·"], state: "borrow" }
          ],
          arrows: [
            { from: "s1", to: "h1", kind: "own", label: "拥有" },
            { from: "s2", to: "h1", kind: "borrow", label: "&T × 2" }
          ]
        },
        {
          line: 3,
          note: "若 r1 还在后面被读取，此刻借出 &mut nums 会触发 E0502 冲突；先结束读引用即可平安移交独占写锁。",
          stack: [
            { id: "s1", name: "nums", type: "Vec<i32>", val: "权限借出中", state: "moved", tag: "挂起" },
            { id: "s2", name: "w", type: "&mut Vec", val: "独占可变引用", state: "mut", tag: "独占写" }
          ],
          heap: [
            { id: "h1", title: "Vec Heap", cells: ["10", "65", "120", "·"], state: "mut" }
          ],
          arrows: [
            { from: "s2", to: "h1", kind: "mut", label: "&mut 独占" }
          ]
        },
        {
          line: 4,
          note: "通过独占写引用 w.push(88) 安全原地扩容写入；绝不会令任何存活中的旧引用悬垂！",
          stack: [
            { id: "s1", name: "nums", type: "Vec<i32>", val: "len:4 | cap:4", state: "active", tag: "恢复 R+W" },
            { id: "s2", name: "w", type: "&mut Vec", val: "借用结束", state: "moved", tag: "释放锁" }
          ],
          heap: [
            { id: "h1", title: "Vec Heap", cells: ["10", "65", "120", "88"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "拥有" }]
        }
      ]
    },

    // Stage 2: Fat Pointer Slices (&str / &[T])
    slices: {
      badge: "胖指针视图",
      title: "切片 &str / &[T]：零拷贝的 (ptr, len) 窗口",
      code: [
        'let text = String::from("rust forge");',
        "let head: &str = &text[0..4];  // 指向字节 0，长度 4",
        "let tail: &str = &text[5..10]; // 指向字节 5，长度 5",
        "// 两者共享同一块堆内存，总堆拷贝 = 0 字节！"
      ],
      steps: [
        {
          line: 1,
          note: "原始 String 在堆上持有 10 个 UTF-8 字节，text 掌管这块堆内存的释放权。",
          stack: [
            { id: "s1", name: "text", type: "String", val: "ptr:0 | len:10", state: "active", tag: "所有者" }
          ],
          heap: [
            { id: "h1", title: "UTF-8 Bytes [0..10]", cells: ["r u s t", " ", "f o r g e"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "0..10" }]
        },
        {
          line: 2,
          note: "切片 head 只是栈上 16 字节胖指针 (ptr+0, len=4)，直接框住堆上的 \"rust\" 区间。",
          stack: [
            { id: "s1", name: "text", type: "String", val: "冻结修改", state: "normal", tag: "所有者" },
            { id: "s2", name: "head", type: "&str", val: "ptr+0 | len:4", state: "borrow", tag: "\"rust\"" }
          ],
          heap: [
            { id: "h1", title: "UTF-8 Bytes [0..10]", cells: ["[r u s t]", " ", "f o r g e"], state: "borrow" }
          ],
          arrows: [{ from: "s2", to: "h1", kind: "borrow", label: "窗口 [0..4]" }]
        },
        {
          line: 3,
          note: "多个只读切片 head 与 tail 可以同时安全地指向同一堆缓冲区的不同窗口，全程零拷贝。",
          stack: [
            { id: "s2", name: "head", type: "&str", val: "ptr+0 | len:4", state: "borrow", tag: "\"rust\"" },
            { id: "s3", name: "tail", type: "&str", val: "ptr+5 | len:5", state: "borrow", tag: "\"forge\"" }
          ],
          heap: [
            { id: "h1", title: "UTF-8 Bytes [0..10]", cells: ["[r u s t]", " ", "[f o r g e]"], state: "borrow" }
          ],
          arrows: [
            { from: "s2", to: "h1", kind: "borrow", label: "[0..4]" },
            { from: "s3", to: "h1", kind: "borrow", label: "[5..10]" }
          ]
        },
        {
          line: 4,
          note: "正因为 &String 可自动解引用成 &str，函数参数优先写 &str 能同时兼容 String、字面量与任意子切片。",
          stack: [
            { id: "s1", name: "fn first_word(s: &str)", type: "通用切片入口", val: "零分配接收", state: "active", tag: "最佳实践" }
          ],
          heap: [
            { id: "h1", title: "任意来源 UTF-8", cells: ["String", "&str", "子切片"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "统一视图" }]
        }
      ]
    },

    // Stage 2: NLL Borrow Conflict & Resolution
    nll_conflict: {
      badge: "NLL 生命周期",
      title: "为什么会产生 E0502，以及 NLL 如何化解它",
      code: [
        "let first = &items[0];            // 1. 不可变借用开始",
        "let msg = format!(\"first={first}\"); // 2. 最后一次读取 first",
        "// ⬆️ NLL：不可变借用在此精准结束！",
        "items.push(msg);                  // 3. 安全发起可变借用"
      ],
      steps: [
        {
          line: 1,
          note: "first 借用了 items 内部的第一个元素；此时若直接 push 可能导致 Vec 扩容搬家，使 first 变成野指针。",
          stack: [
            { id: "s1", name: "items", type: "Vec<String>", val: "借出只读锁", state: "normal", tag: "冻结" },
            { id: "s2", name: "first", type: "&String", val: "指向 items[0]", state: "borrow", tag: "读锁活跃" }
          ],
          heap: [
            { id: "h1", title: "items 缓冲区", cells: ["alpha", "beta"], state: "borrow" }
          ],
          arrows: [{ from: "s2", to: "h1", kind: "borrow", label: "读锁" }],
          timeline: { rSpan: [10, 52], wSpan: null, conflict: false }
        },
        {
          line: 2,
          note: "先把格式化结果存入独立拥有的新 String msg——这是 first 最后一次被使用。",
          stack: [
            { id: "s2", name: "first", type: "&String", val: "最后一次读取", state: "borrow", tag: "即将结束" },
            { id: "s3", name: "msg", type: "String", val: "\"first=alpha\"", state: "active", tag: "独立数据" }
          ],
          heap: [
            { id: "h1", title: "items 缓冲区", cells: ["alpha", "beta"], state: "borrow" },
            { id: "h2", title: "msg 堆文本", cells: ["first=alpha"], state: "owned" }
          ],
          arrows: [
            { from: "s2", to: "h1", kind: "borrow", label: "最后读取" },
            { from: "s3", to: "h2", kind: "own", label: "拥有" }
          ],
          timeline: { rSpan: [10, 52], wSpan: null, conflict: false }
        },
        {
          line: 3,
          note: "非词法生命周期（NLL）判定读锁区间在第 2 行末即终止，不必等到整个函数结束。",
          stack: [
            { id: "s1", name: "items", type: "Vec<String>", val: "恢复完整权限", state: "mut", tag: "可写" },
            { id: "s2", name: "first", type: "&String", val: "借用已释放", state: "moved", tag: "NLL 终止" }
          ],
          heap: [
            { id: "h1", title: "items 缓冲区", cells: ["alpha", "beta"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "解锁" }],
          timeline: { rSpan: [10, 52], wSpan: [62, 92], conflict: false }
        },
        {
          line: 4,
          note: "读锁区间与写锁区间零重叠，items.push(msg) 安全通过编译，把 msg 所有权移入列表末尾。",
          stack: [
            { id: "s1", name: "items", type: "Vec<String>", val: "len: 3", state: "active", tag: "写入完成" }
          ],
          heap: [
            { id: "h1", title: "items 缓冲区", cells: ["alpha", "beta", "first=alpha"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "安全拥有" }],
          timeline: { rSpan: [10, 52], wSpan: [62, 92], conflict: false }
        }
      ]
    },

    // Stage 3: Struct & Enum Tagged Union
    enum_adt: {
      badge: "代数数据类型",
      title: "enum 带载荷变体与穷尽 match 内存模型",
      code: [
        "enum Command { Move(i32, i32), Scale(i32), Reset }",
        "let cmd = Command::Move(3, -1); // 标签 + 载荷紧致打包",
        "match cmd {",
        "    Command::Move(dx, dy) => (x + dx, y + dy),",
        "}"
      ],
      steps: [
        {
          line: 1,
          note: "Rust 的 enum 在内存中是「标签位（discriminant）+ 最大载荷槽」，比面向对象的虚表多态紧凑得多。",
          stack: [
            { id: "s1", name: "Command 布局", type: "12 bytes", val: "[tag | slot0 | slot1]", state: "active", tag: "栈上内联" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "构造 Command::Move(3, -1) 将标签设为 Move，并把载荷 3 与 -1 直接写入栈槽，零堆分配。",
          stack: [
            { id: "s1", name: "cmd", type: "Command", val: "tag=Move | dx:3 | dy:-1", state: "active", tag: "已激活" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 3,
          note: "match 在编译期检查是否覆盖了 Move / Scale / Reset 全部变体——漏掉任意一种都会触发 E0004。",
          stack: [
            { id: "s1", name: "cmd", type: "Command", val: "匹配标签: Move", state: "borrow", tag: "穷尽检查 ✓" },
            { id: "s2", name: "解构绑定", type: "(i32, i32)", val: "dx = 3, dy = -1", state: "active", tag: "安全提取" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 3: Option / Result Railway Flow
    result_railway: {
      badge: "错误轨道模型",
      title: "Result<T, E> 与 ? 运算符的双轨短路传播",
      code: [
        "let (l, r) = input.split_once(':').ok_or(MissingColon)?;",
        "let start = parse_port(l)?; // Ok 解包继续，Err 立刻短路",
        "let end = parse_port(r)?;   // 每一步清晰标注传播点 ?",
        "Ok((start, end))            // 全程成功，沿绿色主轨返回"
      ],
      steps: [
        {
          line: 1,
          note: "split_once 返回 Option；.ok_or(...) 把 None 转为领域错误 MissingColon，? 决定走绿轨还是红轨。",
          stack: [
            { id: "s1", name: "绿轨 Ok", type: "(&str, &str)", val: '("8080", "8090")', state: "active", tag: "继续" },
            { id: "s2", name: "红轨 Err", type: "PortError", val: "MissingColon", state: "moved", tag: "未触发" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "若解析 \"abc\" 失败，? 运算符立即沿红轨把 Err(InvalidNumber) 返回给调用方，后续代码不会执行。",
          stack: [
            { id: "s1", name: "绿轨 Ok", type: "u16", val: "start = 8080", state: "active", tag: "已解包" },
            { id: "s2", name: "红轨 Err", type: "PortError", val: "InvalidNumber / ZeroPort", state: "error", tag: "短路出口" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 4,
          note: "所有校验都通过时，末尾尾表达式 Ok((8080, 8090)) 干净交付结果，全程零 panic、零隐式异常。",
          stack: [
            { id: "s1", name: "返回值", type: "Result<(u16,u16), _>", val: "Ok((8080, 8090))", state: "active", tag: "类型安全" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 4: HashMap Entry & Generics/Trait Dispatch
    trait_dispatch: {
      badge: "分发与多态",
      title: "泛型静态分发（单态化）vs &dyn Trait 动态分发",
      code: [
        "fn largest<T: PartialOrd>(xs: &[T]) // 编译期为每种 T 生成特化码",
        "let items: &[&dyn Priceable] = &[&book, &course];",
        "// 胖指针 = (数据指针 data_ptr, 虚方法表 vtable_ptr)",
        "items.iter().map(|i| i.final_price()).sum()"
      ],
      steps: [
        {
          line: 1,
          note: "泛型函数在编译期单态化为 largest_i32、largest_str 等独立机器码，运行期零额外开销。",
          stack: [
            { id: "s1", name: "largest::<i32>", type: "静态特化", val: "直接内联指令", state: "active", tag: "零成本" },
            { id: "s2", name: "largest::<String>", type: "静态特化", val: "直接内联指令", state: "active", tag: "零成本" }
          ],
          heap: [],
          arrows: []
        },
        {
          line: 2,
          note: "异构切片 &[&dyn Priceable] 允许把 Book 和 DiscountCourse 放进同一集合统一处理。",
          stack: [
            { id: "s1", name: "items[0]", type: "&dyn Priceable", val: "data:Book | vtable#1", state: "borrow", tag: "胖指针" },
            { id: "s2", name: "items[1]", type: "&dyn Priceable", val: "data:Course | vtable#2", state: "borrow", tag: "胖指针" }
          ],
          heap: [
            { id: "h1", title: "Book { price: 68 }", cells: ["final_price -> 68"], state: "owned" },
            { id: "h2", title: "Course { 199, -50 }", cells: ["final_price -> 149"], state: "mut" }
          ],
          arrows: [
            { from: "s1", to: "h1", kind: "borrow", label: "vtable#1" },
            { from: "s2", to: "h2", kind: "mut", label: "vtable#2" }
          ]
        },
        {
          line: 4,
          note: "遍历时通过各自 vtable 动态派发 final_price()，安全汇总出 68 + 149 = 217。",
          stack: [
            { id: "s1", name: "total_price", type: "u32", val: "217", state: "active", tag: "多态汇总" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 4: Lifetimes 'a
    lifetimes: {
      badge: "生命周期关系",
      title: "生命周期标注 'a：约束返回引用不比输入活得更久",
      code: [
        "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str",
        "let long = String::from(\"rust forge\"); // 存活区间长",
        "{ let short = String::from(\"go\");      // 存活区间短",
        "  let res = longest(&long, &short); }  // 'a = 较短者交集"
      ],
      steps: [
        {
          line: 1,
          note: "标注 'a 并不改变任何变量的真实寿命，只是告诉编译器：返回值的有效区间 <= min(x, y)。",
          stack: [
            { id: "s1", name: "x: &'a str", type: "输入引用", val: "寿命 L1", state: "borrow", tag: "'a 约束" },
            { id: "s2", name: "y: &'a str", type: "输入引用", val: "寿命 L2", state: "borrow", tag: "'a 约束" }
          ],
          heap: [],
          arrows: [],
          timeline: { rSpan: [8, 92], wSpan: [28, 68], conflict: false, rLabel: "long 存活期", wLabel: "short 与 res ('a) 有效交集" }
        },
        {
          line: 3,
          note: "short 在内层花括号结束时就被 Drop；因此返回引用 res 只能在交集区间内使用，绝不能逃出花括号。",
          stack: [
            { id: "s1", name: "long", type: "String", val: "外层存活", state: "active", tag: "有效" },
            { id: "s2", name: "short", type: "String", val: "离开块即释放", state: "mut", tag: "短寿命" },
            { id: "s3", name: "res", type: "&'a str", val: "受限于 short", state: "borrow", tag: "交集 'a" }
          ],
          heap: [
            { id: "h1", title: "堆文本", cells: ["rust forge", "go"], state: "borrow" }
          ],
          arrows: [{ from: "s3", to: "h1", kind: "borrow", label: "安全借用" }],
          timeline: { rSpan: [8, 92], wSpan: [28, 68], conflict: false, rLabel: "long 存活期", wLabel: "res 安全使用范围 ('a)" }
        },
        {
          line: 4,
          note: "一旦把 res 带出内层块继续打印，编译器立刻报 E0597（borrowed value does not live long enough），编译期封死悬垂指针。",
          stack: [
            { id: "s1", name: "long", type: "String", val: "仍有效", state: "normal", tag: "存活" },
            { id: "s2", name: "short", type: "String", val: "已 Drop 释放", state: "moved", tag: "销毁" },
            { id: "s3", name: "越界使用 res", type: "编译拦截", val: "阻止悬垂读取", state: "error", tag: "E0597" }
          ],
          heap: [],
          arrows: [],
          timeline: { rSpan: [8, 92], wSpan: [68, 90], conflict: true, rLabel: "long 存活期", wLabel: "short 已释放（禁止越界使用 res）" }
        }
      ]
    },

    // Stage 5: Zero-Cost Iterator Pipeline
    iterators: {
      badge: "惰性零分配",
      title: "迭代器适配器链：无中间 Vec 的单次融合循环",
      code: [
        'items.iter()                       // 借用原切片，零拷贝',
        '  .filter_map(|s| s.parse().ok())  // 惰性跳过非法项',
        '  .filter(|&n| n > 0).map(|n| n*n) // 编译期融合为单层循环',
        '  .sum()                           // 消费者驱动逐个求值'
      ],
      steps: [
        {
          line: 1,
          note: "iter() 只创建一个轻量游标（指针 + 终点），此时不遍历任何元素，也不分配临时数组。",
          stack: [
            { id: "s1", name: "Iter 游标", type: "惰性生成器", val: '指向 "3"', state: "active", tag: "0 分配" }
          ],
          heap: [
            { id: "h1", title: "原始切片", cells: ['"3"', '"-2"', '"bad"', '"4"'], state: "borrow" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "按需拉取" }]
        },
        {
          line: 2,
          note: "单个元素顺着管线垂直穿过：\"3\" -> Ok(3) -> >0 -> 9 -> 累加；\"bad\" 在第一站直接被丢弃。",
          stack: [
            { id: "s1", name: "流水线通道", type: "单元素直通", val: '"3" → 3 → 9 | "bad" ✕', state: "borrow", tag: "无中间容器" }
          ],
          heap: [
            { id: "h1", title: "累加寄存器", cells: ["acc = 9"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "逐项规约" }]
        },
        {
          line: 4,
          note: ".sum() 驱动完最后一个元素 \"4\" (+16)，直接产出 25；整条链编译后与手写 for 循环几乎完全等价。",
          stack: [
            { id: "s1", name: "total", type: "i64", val: "25 (9 + 16)", state: "active", tag: "零成本抽象" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 5: Smart Pointers Box / Rc / RefCell
    smart_pointers: {
      badge: "智能指针图谱",
      title: "Box 堆递归、Rc 引用计数与 RefCell 内部可变性",
      code: [
        "let a = Rc::new(AuditLog::new()); // 堆上分配 + 计数 strong=1",
        "let b = Rc::clone(&a);            // 仅 +1 计数 (strong=2)，零拷贝",
        'a.record("init");                 // &self 经 RefCell 动态借出写锁',
        'b.record("done");                 // 双方共享同一份日志 Vec'
      ],
      steps: [
        {
          line: 1,
          note: "Rc::new 在堆上打包「强引用计数 strong=1 + RefCell<Vec>」，打破单一所有者限制。",
          stack: [
            { id: "s1", name: "a", type: "Rc<AuditLog>", val: "ptr -> 0x4C", state: "active", tag: "共享指针" }
          ],
          heap: [
            { id: "h1", title: "RcBox #0x4C · strong = 1", cells: ["RefCell: []"], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "计数 1" }]
        },
        {
          line: 2,
          note: "Rc::clone(&a) 只把堆上的 strong 计数递增到 2，不复制内部 Vec；最后一个 Rc 离开作用域时自动释放。",
          stack: [
            { id: "s1", name: "a", type: "Rc<AuditLog>", val: "ptr -> 0x4C", state: "normal", tag: "持有者 1" },
            { id: "s2", name: "b", type: "Rc<AuditLog>", val: "ptr -> 0x4C", state: "active", tag: "持有者 2" }
          ],
          heap: [
            { id: "h1", title: "RcBox #0x4C · strong = 2", cells: ["RefCell: []"], state: "borrow" }
          ],
          arrows: [
            { from: "s1", to: "h1", kind: "borrow", label: "共享" },
            { from: "s2", to: "h1", kind: "borrow", label: "共享" }
          ]
        },
        {
          line: 3,
          note: "Rc 对外只允许不可变借用，但内部包裹 RefCell 后可在运行期安全借出临时可变锁写入 \"init\"。",
          stack: [
            { id: "s1", name: "a.record(...)", type: "&self", val: "borrow_mut() 临时写锁", state: "mut", tag: "运行期校验" },
            { id: "s2", name: "b", type: "Rc<AuditLog>", val: "ptr -> 0x4C", state: "normal", tag: "持有者 2" }
          ],
          heap: [
            { id: "h1", title: "RcBox #0x4C · strong = 2", cells: ['RefCell: ["init"]'], state: "mut" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "mut", label: "写入" }]
        },
        {
          line: 4,
          note: "b 调用 record(\"done\") 后，通过 a.snapshot() 也能立刻看到完整列表 [\"init\", \"done\"]。",
          stack: [
            { id: "s1", name: "a & b", type: "共享视图", val: "strong = 2", state: "active", tag: "同步可见" }
          ],
          heap: [
            { id: "h1", title: "RcBox #0x4C · strong = 2", cells: ['"init"', '"done"'], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "同一数据" }]
        }
      ]
    },

    // Stage 5: Fearless Concurrency (thread + mpsc + Arc<Mutex>)
    concurrency: {
      badge: "无畏并发",
      title: "mpsc 所有权通道与 Arc<Mutex<T>> 跨线程协作",
      code: [
        "let (tx, rx) = mpsc::channel();",
        "thread::spawn(move || { tx1.send(sub); }); // move 移交分块所有权",
        "drop(tx); // 释放主线程发送端，确保 rx 迭代能正常闭合",
        "let total: i64 = rx.into_iter().sum(); // 零数据竞争汇总"
      ],
      steps: [
        {
          line: 1,
          note: "mpsc（多生产者、单消费者）创建线程安全通道：克隆任意多个 Sender 发往各工作线程。",
          stack: [
            { id: "s1", name: "Main 主线程", type: "tx + rx", val: "切分任务分块", state: "active", tag: "调度" }
          ],
          heap: [
            { id: "h1", title: "mpsc Channel 队列", cells: ["空队列"], state: "borrow" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "建立通道" }]
        },
        {
          line: 2,
          note: "move 闭包把每个 chunk 的所有权完整移入子线程，主线程无法再触碰该分块——数据竞争在编译期归零。",
          stack: [
            { id: "s1", name: "Worker #1", type: "move chunk1", val: "计算子集和 = 6", state: "mut", tag: "并行计算" },
            { id: "s2", name: "Worker #2", type: "move chunk2", val: "计算子集和 = 30", state: "mut", tag: "并行计算" }
          ],
          heap: [
            { id: "h1", title: "mpsc Channel 队列", cells: ["6", "30"], state: "mut" }
          ],
          arrows: [
            { from: "s1", to: "h1", kind: "mut", label: "send(6)" },
            { from: "s2", to: "h1", kind: "mut", label: "send(30)" }
          ]
        },
        {
          line: 3,
          note: "子线程结束后其 Sender 自动销毁；主线程主动 drop(tx)，通道关闭信号才会送达接收端 rx。",
          stack: [
            { id: "s1", name: "所有 Sender", type: "已全部 Drop", val: "发送端计数 = 0", state: "moved", tag: "关闭通道" },
            { id: "s2", name: "Main rx", type: "Receiver<i64>", val: "安全读取直至 EOF", state: "active", tag: "无死锁" }
          ],
          heap: [
            { id: "h1", title: "mpsc Channel 队列", cells: ["6", "30", "EOF"], state: "owned" }
          ],
          arrows: [{ from: "s2", to: "h1", kind: "own", label: "drain" }]
        },
        {
          line: 4,
          note: "主线程按顺序汇总出总和 36；若需跨线程共享可变状态，则由编译器通过 Send/Sync 引导选用 Arc<Mutex<T>>。",
          stack: [
            { id: "s1", name: "total", type: "i64", val: "36", state: "active", tag: "Send + Sync ✓" }
          ],
          heap: [],
          arrows: []
        }
      ]
    },

    // Stage 6: Capstone TaskForge Engine Architecture
    task_engine: {
      badge: "引擎架构",
      title: "TaskForge：BTreeMap 有序存储 + 状态机单向流转",
      code: [
        "engine.create(\"设计引擎\", &[\"Rust\"])?; // 分配 ID=1, Status::Todo",
        "engine.advance(1)?;                    // Todo -> Doing",
        "engine.advance(1)?;                    // Doing -> Done",
        "engine.by_tag(\"rust\")                  // 借用返回有序 Vec<&Task>"
      ],
      steps: [
        {
          line: 1,
          note: "create() 校验非空标题后分配自增 ID=1，将 Task 所有权存入按键有序的 BTreeMap<u32, Task>。",
          stack: [
            { id: "s1", name: "TaskEngine", type: "next_id: 2", val: "BTreeMap (len=1)", state: "active", tag: "有序索引" }
          ],
          heap: [
            { id: "h1", title: "Task #1", cells: ["Todo", '["rust"]'], state: "owned" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "own", label: "id=1" }]
        },
        {
          line: 2,
          note: "advance(1) 通过 get_mut(&1) 借出唯一可变引用，按枚举状态机推进至 Doing，再推进至终态 Done。",
          stack: [
            { id: "s1", name: "advance(1)", type: "&mut Task", val: "Todo → Doing → Done", state: "mut", tag: "状态机" }
          ],
          heap: [
            { id: "h1", title: "Task #1", cells: ["Done ✓", '["rust"]'], state: "mut" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "mut", label: "合法流转" }]
        },
        {
          line: 4,
          note: "by_tag(\"rust\") 返回借用切片列表 Vec<&Task>，全程不克隆任何 Task 字符串，生命周期直接绑定 &self。",
          stack: [
            { id: "s1", name: "by_tag 结果", type: "Vec<&Task>", val: "[&Task#1] (按 ID 升序)", state: "borrow", tag: "零拷贝查询" }
          ],
          heap: [
            { id: "h1", title: "BTreeMap 存储", cells: ["Task #1 (Done)"], state: "borrow" }
          ],
          arrows: [{ from: "s1", to: "h1", kind: "borrow", label: "借用引用" }]
        }
      ]
    }
  };

  function escapeHtml(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function renderDiagramSvg(step) {
    const stack = step.stack || [];
    const heap = step.heap || [];
    const arrows = step.arrows || [];
    const hasHeap = heap.length > 0;
    const rows = Math.max(stack.length, heap.length, 1);
    const cardH = 44;
    const gapY = 10;
    const topY = 28;
    const bodyH = topY + rows * cardH + (rows - 1) * gapY + 12;
    const hasTimeline = Boolean(step.timeline);
    const totalH = bodyH + (hasTimeline ? 48 : 4);

    const stackW = hasHeap ? 206 : 360;
    const stackX = hasHeap ? 12 : 100;
    const heapX = 312;
    const heapW = 236;

    const posMap = new Map();
    const stateColors = {
      active: { fill: "var(--viz-active-bg)", stroke: "var(--brand)", tagBg: "var(--viz-active-tag)", tagInk: "var(--brand)" },
      mut: { fill: "var(--viz-mut-bg)", stroke: "var(--viz-mut-stroke)", tagBg: "var(--viz-mut-tag)", tagInk: "var(--viz-mut-stroke)" },
      borrow: { fill: "var(--viz-borrow-bg)", stroke: "var(--success)", tagBg: "var(--viz-borrow-tag)", tagInk: "var(--success)" },
      error: { fill: "var(--viz-err-bg)", stroke: "var(--danger)", tagBg: "var(--viz-err-tag)", tagInk: "var(--danger)" },
      moved: { fill: "var(--viz-moved-bg)", stroke: "var(--line-strong)", tagBg: "var(--panel-soft)", tagInk: "var(--faint)" },
      normal: { fill: "var(--panel)", stroke: "var(--line)", tagBg: "var(--panel-soft)", tagInk: "var(--muted)" },
      owned: { fill: "var(--viz-active-bg)", stroke: "var(--brand)", tagBg: "var(--viz-active-tag)", tagInk: "var(--brand)" },
      static: { fill: "var(--panel)", stroke: "var(--line)", tagBg: "var(--panel-soft)", tagInk: "var(--muted)" }
    };

    const parts = [];
    // Soft translucent zone backdrops so Stack vs Heap separation reads instantly
    const zoneTop = 6;
    const zoneH = bodyH - 10;
    parts.push(`<rect x="${stackX - 6}" y="${zoneTop}" width="${stackW + 12}" height="${zoneH}" rx="12" fill="var(--viz-zone-bg)" stroke="var(--viz-zone-border)" stroke-width="1" stroke-dasharray="3 3"/>`);
    parts.push(`<text x="${stackX + 4}" y="19" class="viz-zone-label">STACK · 栈帧</text>`);
    if (hasHeap) {
      parts.push(`<rect x="${heapX - 6}" y="${zoneTop}" width="${heapW + 12}" height="${zoneH}" rx="12" fill="var(--viz-zone-bg)" stroke="var(--viz-zone-border)" stroke-width="1" stroke-dasharray="3 3"/>`);
      parts.push(`<text x="${heapX + 4}" y="19" class="viz-zone-label">HEAP · 堆 / 共享区</text>`);
    }

    stack.forEach((item, i) => {
      const y = topY + i * (cardH + gapY);
      const st = stateColors[item.state] || stateColors.normal;
      const dash = item.state === "moved" ? ' stroke-dasharray="4 3"' : "";
      const opacity = item.state === "moved" ? ' opacity="0.62"' : "";
      posMap.set(item.id, { rx: stackX + stackW, cy: y + cardH / 2 });
      parts.push(`<g class="viz-node"${opacity}>`);
      parts.push(`<rect x="${stackX}" y="${y}" width="${stackW}" height="${cardH}" rx="10" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.2"${dash}/>`);
      parts.push(`<text x="${stackX + 10}" y="${y + 17}" class="viz-var-name">${escapeHtml(item.name)}</text>`);
      parts.push(`<text x="${stackX + 10}" y="${y + 33}" class="viz-var-val">${escapeHtml(item.val)}</text>`);
      if (item.tag) {
        const tagW = Math.min(76, Math.max(40, item.tag.length * 9 + 14));
        const tx = stackX + stackW - tagW - 8;
        parts.push(`<rect x="${tx}" y="${y + 8}" width="${tagW}" height="17" rx="5" fill="${st.tagBg}"/>`);
        parts.push(`<text x="${tx + tagW / 2}" y="${y + 19.5}" text-anchor="middle" class="viz-tag" fill="${st.tagInk}">${escapeHtml(item.tag)}</text>`);
      }
      parts.push(`</g>`);
    });

    heap.forEach((blk, i) => {
      const y = topY + i * (cardH + gapY);
      const st = stateColors[blk.state] || stateColors.owned;
      posMap.set(blk.id, { lx: heapX, cy: y + cardH / 2 });
      parts.push(`<g class="viz-node">`);
      parts.push(`<rect x="${heapX}" y="${y}" width="${heapW}" height="${cardH}" rx="10" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.2"/>`);
      parts.push(`<text x="${heapX + 10}" y="${y + 15.5}" class="viz-heap-title">${escapeHtml(blk.title)}</text>`);
      const cellCount = Math.max(1, blk.cells.length);
      const cellGap = 5;
      const cellW = (heapW - 20 - cellGap * (cellCount - 1)) / cellCount;
      blk.cells.forEach((cell, ci) => {
        const cx = heapX + 10 + ci * (cellW + cellGap);
        parts.push(`<rect x="${cx}" y="${y + 21}" width="${cellW}" height="17" rx="4" fill="var(--panel)" stroke="var(--hairline)" stroke-width="1"/>`);
        parts.push(`<text x="${cx + cellW / 2}" y="${y + 32.5}" text-anchor="middle" class="viz-cell-text">${escapeHtml(cell)}</text>`);
      });
      parts.push(`</g>`);
    });

    const arrowColor = {
      own: "var(--brand)",
      borrow: "var(--success)",
      mut: "var(--viz-mut-stroke)",
      error: "var(--danger)"
    };

    arrows.forEach((arr) => {
      const from = posMap.get(arr.from);
      const to = posMap.get(arr.to);
      if (!from || !to) return;
      const x1 = from.rx + 2;
      const y1 = from.cy;
      const x2 = to.lx - 4;
      const y2 = to.cy;
      const mx = (x1 + x2) / 2;
      const col = arrowColor[arr.kind] || arrowColor.own;
      const dash = arr.kind === "error" || arr.kind === "borrow" ? ' stroke-dasharray="4 3"' : "";
      parts.push(`<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="1.8"${dash} marker-end="url(#vizArrow-${arr.kind})"/>`);
      if (arr.label) {
        const ly = (y1 + y2) / 2 - 9;
        parts.push(`<text x="${mx}" y="${ly}" text-anchor="middle" class="viz-arrow-label" fill="${col}">${escapeHtml(arr.label)}</text>`);
      }
    });

    if (hasTimeline) {
      const tl = step.timeline;
      const ty = bodyH + 8;
      const trackX = 16;
      const trackW = 528;
      parts.push(`<line x1="${trackX}" y1="${ty + 14}" x2="${trackX + trackW}" y2="${ty + 14}" stroke="var(--line)" stroke-width="2" stroke-linecap="round"/>`);
      if (tl.rSpan) {
        const rx = trackX + (trackW * tl.rSpan[0]) / 100;
        const rw = (trackW * (tl.rSpan[1] - tl.rSpan[0])) / 100;
        parts.push(`<rect x="${rx}" y="${ty + 9}" width="${rw}" height="10" rx="5" fill="var(--success)" opacity="0.28" stroke="var(--success)" stroke-width="1.2"/>`);
        parts.push(`<text x="${rx}" y="${ty + 4}" class="viz-tl-label" fill="var(--success)">${escapeHtml(tl.rLabel || "&T 只读借用区间")}</text>`);
      }
      if (tl.wSpan) {
        const wx = trackX + (trackW * tl.wSpan[0]) / 100;
        const ww = (trackW * (tl.wSpan[1] - tl.wSpan[0])) / 100;
        const wc = tl.conflict ? "var(--danger)" : "var(--viz-mut-stroke)";
        parts.push(`<rect x="${wx}" y="${ty + 21}" width="${ww}" height="10" rx="5" fill="${wc}" opacity="0.28" stroke="${wc}" stroke-width="1.2"/>`);
        parts.push(`<text x="${wx}" y="${ty + 41}" class="viz-tl-label" fill="${wc}">${escapeHtml(tl.wLabel || "&mut 可变借用区间")}</text>`);
      }
    }

    return `
      <svg class="viz-svg" viewBox="0 0 560 ${totalH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="内存与所有权动态图谱">
        <defs>
          <marker id="vizArrow-own" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="var(--brand)"/></marker>
          <marker id="vizArrow-borrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="var(--success)"/></marker>
          <marker id="vizArrow-mut" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="var(--viz-mut-stroke)"/></marker>
          <marker id="vizArrow-error" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="var(--danger)"/></marker>
        </defs>
        ${parts.join("")}
      </svg>
    `;
  }

  function mount(container, sceneKey, highlightFn) {
    const scene = SCENES[sceneKey];
    if (!container || !scene) return null;

    let stepIndex = 0;
    let playTimer = 0;

    function stopPlay() {
      if (!playTimer) return;
      window.clearInterval(playTimer);
      playTimer = 0;
      const playBtn = container.querySelector("[data-viz-play]");
      if (playBtn) playBtn.textContent = "演示";
    }

    function render() {
      const step = scene.steps[stepIndex];
      const total = scene.steps.length;
      const pct = Math.round(((stepIndex + 1) / total) * 100);
      const codeHtml = scene.code.map((line, i) => {
        const lineNo = i + 1;
        const active = lineNo === step.line;
        const matchedStep = scene.steps.findIndex((s) => s.line === lineNo);
        const clickable = matchedStep >= 0;
        return `<div class="viz-code-line ${active ? "is-active" : ""} ${clickable ? "is-clickable" : ""}" ${clickable ? `data-viz-step="${matchedStep}" role="button" tabindex="0"` : ""}><span class="viz-ln">${lineNo}</span><code>${highlightFn ? highlightFn(line) : escapeHtml(line)}</code></div>`;
      }).join("");

      container.innerHTML = `
        <div class="viz-header">
          <div class="viz-title-wrap">
            <span class="viz-badge">${escapeHtml(scene.badge)}</span>
            <strong class="viz-title">${escapeHtml(scene.title)}</strong>
          </div>
          <div class="viz-controls">
            <span class="viz-step-count">${stepIndex + 1} / ${total}</span>
            <button class="viz-btn" type="button" data-viz-prev ${stepIndex === 0 ? "disabled" : ""} aria-label="上一步">‹</button>
            <button class="viz-btn" type="button" data-viz-next ${stepIndex === total - 1 ? "disabled" : ""} aria-label="下一步">›</button>
            <button class="viz-btn viz-play-btn" type="button" data-viz-play>${playTimer ? "暂停" : "演示"}</button>
          </div>
        </div>
        <div class="viz-progress-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
        <div class="viz-code-strip">${codeHtml}</div>
        <div class="viz-canvas">${renderDiagramSvg(step)}</div>
        <div class="viz-note">${escapeHtml(step.note)}</div>
      `;

      container.querySelectorAll("[data-viz-step]").forEach((row) => {
        const jump = () => {
          stopPlay();
          const idx = Number(row.dataset.vizStep);
          if (Number.isInteger(idx) && idx !== stepIndex) { stepIndex = idx; render(); }
        };
        row.addEventListener("click", jump);
        row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jump(); } });
      });

      container.querySelector("[data-viz-prev]")?.addEventListener("click", () => {
        stopPlay();
        if (stepIndex > 0) { stepIndex -= 1; render(); }
      });
      container.querySelector("[data-viz-next]")?.addEventListener("click", () => {
        stopPlay();
        if (stepIndex < total - 1) { stepIndex += 1; render(); }
      });
      container.querySelector("[data-viz-play]")?.addEventListener("click", () => {
        if (playTimer) {
          stopPlay();
          return;
        }
        if (stepIndex >= total - 1) stepIndex = 0;
        render();
        playTimer = window.setInterval(() => {
          if (stepIndex < total - 1) {
            stepIndex += 1;
            render();
          } else {
            stopPlay();
          }
        }, 1900);
        const playBtn = container.querySelector("[data-viz-play]");
        if (playBtn) playBtn.textContent = "暂停";
      });
    }

    render();
    return { destroy: stopPlay };
  }

  const SCENE_BY_LESSON = {
    1: "compile_pipeline", 2: "immutability",
    3: "stack_layout", 4: "expr_eval", 5: "expr_eval",
    6: "move_copy", 7: "borrow_locks", 8: "slices", 9: "nll_conflict", 10: "slices",
    11: "struct_methods", 12: "enum_adt", 13: "option_chain", 14: "result_railway", 15: "result_railway",
    16: "vec_hashmap", 17: "vec_hashmap", 18: "trait_dispatch", 19: "trait_dispatch", 20: "lifetimes",
    21: "closures_capture", 22: "iterators", 23: "newtype_parse", 24: "smart_pointers", 25: "concurrency",
    26: "iterators", 27: "task_engine", 28: "task_engine"
  };

  return {
    mount,
    has: (key) => Boolean(SCENES[key]),
    sceneForLesson: (id) => SCENE_BY_LESSON[id] || "move_copy"
  };
})();
