# Dev Log

开发记录只保留对当前仓库仍有解释价值的事实条目。过程性规范、已被替代的实现路径和误导性的“下一步”在清理时直接删除，不做历史存档展示。

## 记录规则

1. 新任务接着当前最大编号继续写；清理旧条目后允许编号出现缺口，缺口不回填。
2. 每个任务文件只保留事实：当前标准、关键决策、验证结果和仍然存在的边界。
3. 已被后续任务推翻的实现方式直接删掉；只有在解释当前标准不可缺省时，才允许简短提及旧方案。
4. 本文件只维护保留下来的事实索引，不追加长篇任务正文。

## 任务索引

1. [建立 README、Roadmap、Config 与 Vike 消费端基础](1.readme-roadmap-config-vike.md)
4. [收敛 entry 发布文档](4.entry-docs-policy.md)
14. [删除 docs.base，收敛零参数 docs 锚点](14.docs-base-removal-and-zero-arg-anchors.md)
15. [收敛 docs 内容配置、导航与重定向标准](15.docs-content-config-and-redirects-standard.md)
16. [建立 shared/types 公共类型入口](16.shared-public-types-entry.md)
19. [建立 docs 页内导航标准](19.docs-page-outline-navigation.md)
20. [重构 components 和 composables 目录结构](20.components-composables-restructure.md)
21. [实现主题系统](21.theme-system-implementation.md)
22. [TOC Sticky 定位优化](22.toc-sticky-positioning.md)
23. [Link 组件与 Vite base 前缀处理](23.link-component-and-base-handling.md)
24. [content 配置：Markdown 插件与组件注入](24.content-config-plugins-and-components.md)
25. [docs 插件 AST 化：支持 re-export 路由写法](25.ast-based-plugin-transforms.md)
26. [Demo 组件切换到 preview/source 数组 API](26.demo-preview-source-array.md)
27. [拆分 CodePreview 基础组件与 Demo 高层封装](27.code-preview-and-demo-split.md)
28. [迁移 comark 0.4 → 0.10](28.comark-0-10-migration.md)
29. [上游升级到 vike 0.5.1 / vike-vue 0.9.18](29.vike-0-5-upgrade.md)
