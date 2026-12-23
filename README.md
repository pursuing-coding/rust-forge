# Rust Forge

面向零基础到工程实战的 28 章 Rust 交互式锻造工坊与代码实验室（基于官方 Rust Playground **Edition 2024** 驱动），零构建依赖、纯静态发布。

- 线上体验：<https://pursuing-coding.github.io/rust-forge/>
- 课程大厅：<https://pursuing-coding.github.io/>

## 核心特性

- **交互式「内存与所有权透视镜」**：内置 21 套可步进/自动播放/点击代码行跳转的 SVG 动态图谱，直观看清编译流水线、Stack ⇄ Heap 布局、`Move` vs `Copy`、`&T` 共享读锁 vs `&mut T` 独占写锁、切片胖指针、NLL 冲突化解、`Option` Niche 零开销优化、闭包捕获、Newtype 不变量、`Rc<RefCell<T>>` 与多线程 `mpsc` 通道。
- **6 道 Rustlings 风格修错挑战**：在所有权（`E0382`）、可变借用（`E0596`）、NLL 读写冲突（`E0502`）、穷尽 `match`（`E0004`）、生命周期（`E0106`）与多线程闭包（`E0373`）关口直接提供真实编译报错代码，配合行号定位与 18 类中文报错诊断直面并驯服编译器。
- **`#[test]` + `Clippy` 精锻双徽章**：每章配备多条真实单元测试断言（全课程共 **82 条**）与官方 `Clippy` 地道度静态体检；测试全过且 Clippy 零警告即点亮本章「精锻」徽章；支持官方 `rustfmt` 一键格式化与专注编码模式。
- **完备自学闭环**：全 28 章配备心智对照表、避坑提示、`84` 条分步解题引导、`56` 条参考实现解析与 `56` 篇官方文档延伸；内置 **20 张 Rust 语法速查卡**（含全库实时搜索与 10 大 `rustc` 报错矩阵）及 **7 套自由演练场模板**（支持运行 `main()`、`#[test]` 与 `Clippy`）。

## 课程大纲（28 章 · 6 阶段 · 82 条断言）

| 阶段 | 章节 | 核心主题与实战 |
| --- | --- | --- |
| 阶段 1 · 语言基础与表达式 | 01–05 | `println!` 与格式占位符、不可变默认与遮蔽、标量/元组/数组、表达式与控制流、尾表达式与防溢出素数判定 |
| 阶段 2 · 所有权、借用与切片 | 06–10 | Move vs Copy（修错 `E0382`）、借用读写锁（修错 `E0596`）、`&str`/`&[T]` 切片、NLL 与 `swap`（修错 `E0502`）、零拷贝文本清洗分词 |
| 阶段 3 · 结构体、枚举与错误处理 | 11–15 | `struct`/`impl` 接收者、穷尽 `match`（修错 `E0004`）、`Option<T>` 组合子、`Result<T, E>` 与 `?`、带行号配置解析器 |
| 阶段 4 · 集合、泛型、Trait 与生命周期 | 16–20 | `Vec`/`HashSet` 保序去重、`HashMap` Entry API、零成本泛型约束、自定义 Trait 与 `&dyn` 多态、生命周期 `'a` 与省略规则（修错 `E0106`） |
| 阶段 5 · 函数式、智能指针与并发 | 21–25 | 闭包 `Fn`/`FnMut`/`FnOnce`、惰性迭代器管线、Newtype + `FromStr`/`TryFrom`/`Display`、`Box`/`Rc`/`RefCell`、无畏并发（修错 `E0373`） |
| 阶段 6 · 工程进阶与结课实战 | 26–28 | 自定义 `Iterator` 与防溢出边界、容错日志分析器、结课项目迷你任务引擎 `TaskForge` |

## 本地预览与校验

需要 Node.js 20 或更高版本：

```bash
npm start
```

打开 <http://127.0.0.1:4176/> 即可预览。

```bash
npm run sync-version    # 同步 favicon / CSS / JS 缓存版本
npm run check           # 校验 JS 语法、28 章结构、可视化映射与 CSS 规范
npm run test:solutions  # 实跑官方 Playground：28 章 82 条 #[test] + Clippy 零警告 + 6 道修错码
```

## 开源许可

本项目基于 MIT 协议开源。
