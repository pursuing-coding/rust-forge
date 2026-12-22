# rust-forge

28 章 Rust 渐进式锻造工坊与代码实验室，官方 Rust Playground（Edition 2024）驱动，涵盖所有权、借用、模式匹配、错误处理、Trait、生命周期、智能指针、无畏并发与内存任务引擎实战。

## 学习路径

| 阶段 | 章节 | 练习内容 |
| --- | --- | --- |
| 阶段 1 · 语言基础与表达式 | 1–5 | `println!`、不可变默认与遮蔽、标量/元组/数组、表达式与控制流、尾表达式与素数判定 |
| 阶段 2 · 所有权、借用与切片 | 6–10 | Move vs Copy、`&T`/`&mut T` 借用规则、`&str`/`&[T]` 切片、NLL 排错、文本清洗实战 |
| 阶段 3 · 结构体、枚举与错误处理 | 11–15 | `struct`/`impl`、`enum` 与穷尽 `match`、`Option<T>`、`Result<T, E>` 与 `?`、配置解析器 |
| 阶段 4 · 集合、泛型、Trait 与生命周期 | 16–20 | `Vec`/`String`、`HashMap` Entry API、泛型与 Trait 约束、自定义 Trait 与 `&dyn`、生命周期 `'a` |
| 阶段 5 · 函数式、智能指针与并发 | 21–25 | 闭包 `Fn`/`FnMut`/`FnOnce`、迭代器链、Newtype + `TryFrom`/`Display`、`Box`/`Rc`/`RefCell`、`thread`/`mpsc`/`Arc<Mutex>` |
| 阶段 6 · 工程进阶与结课实战 | 26–28 | 自定义 `Iterator`、内存安全日志分析器、结课项目迷你任务引擎 `TaskForge` |

## 功能特性

- **真实 `rustc` 与 `#[test]` 驱动**：点击「运行代码」编译执行 `fn main()`；点击「提交验证」在单次请求内跑完全部 `#[test]` 单元测试并逐项反馈断言结果。
- **一键 `rustfmt` 格式化**：内置官方 `rustfmt` 格式化按钮，并保留原生撤销栈（`⌘Z` / `Ctrl+Z`）。
- **Rust 报错诊断与行号定位**：自动解析 `rustc` 报错行号提供「定位第 N 行」，针对 `E0382` / `E0502` / `E0596` / `E0308` / `E0106` 等经典借用检查器报错给出中文排查指引。
- **桌面工作台体验**：Liquid Glass 暖珊瑚霞光与冰川蓝极光界面、可顺滑收放的左侧目录、分类 **Rust 语法速查**、专注代码全屏模式、参考实现抽屉、暗色模式与本地草稿保护。

## 本地预览与校验

需要 Node.js 20 或更高版本：

```bash
npm start
```

打开 http://127.0.0.1:4176/ 预览。

```bash
npm run sync-version    # 同步静态资源缓存版本
npm run check           # 校验 JS 语法、课程结构与 CSS 规范
npm run test:solutions  # 调用官方 Rust Playground 验证全 28 章参考代码与初始模板
```

## 开源许可

本项目基于 MIT 协议开源。
