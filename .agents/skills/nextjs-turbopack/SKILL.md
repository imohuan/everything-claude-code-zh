---
name: nextjs-turbopack
description: Next.js 16+ and Turbopack — incremental bundling, FS caching, dev speed, and when to use Turbopack vs webpack.
---

# Next.js 和 Turbopack

Next.js 16+ 在本地开发中默认使用 Turbopack：一个用 Rust 编写的增量打包器，显著加快了开发启动和热更新速度。

## 何时使用

- **Turbopack（默认开发）**：用于日常开发。更快的冷启动和 HMR，尤其在大型应用中。
- **Webpack（遗留开发）**：仅当你遇到 Turbopack bug 或在开发中依赖仅 webpack 的插件时使用。使用 `--webpack`（或 `--no-turbopack`，取决于你的 Next.js 版本；查看你的版本文档）禁用。
- **生产**：生产构建行为（`next build`）可能使用 Turbopack 或 webpack，取决于 Next.js 版本；查看官方 Next.js 文档获取你的版本。

使用场景：开发或调试 Next.js 16+ 应用、诊断慢速开发启动或 HMR、或优化生产包。

## 工作原理

- **Turbopack**：Next.js 开发的增量打包器。使用文件系统缓存，因此重启更快（例如在大型项目上快 5-14 倍）。
- **开发中默认**：从 Next.js 16 开始，`next dev` 默认使用 Turbopack 运行，除非被禁用。
- **文件系统缓存**：重启会重用之前的工作；缓存通常在 `.next` 下；基本使用不需要额外配置。
- **Bundle Analyzer（Next.js 16.1+）**：实验性 Bundle Analyzer 用于检查输出和查找重依赖；通过配置或实验标志启用（查看你的版本的 Next.js 文档）。

## 示例

### 命令

```bash
next dev
next build
next start
```

### 用法

运行 `next dev` 进行带有 Turbopack 的本地开发。使用 Bundle Analyzer（参见 Next.js 文档）优化代码分割和修剪大依赖。尽可能优先使用 App Router 和服务器组件。

## 最佳实践

- 保持在较新的 Next.js 16.x 上以获得稳定的 Turbopack 和缓存行为。
- 如果开发慢，确保你在使用 Turbopack（默认）且缓存没有被不必要地清除。
- 对于生产包大小问题，使用你的版本的官方 Next.js 包分析工具。
