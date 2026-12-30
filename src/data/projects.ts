import type { ExternalLink, Project } from "../types";

export const projects: Project[] = [
  {
    id: "my-resume",
    index: "01",
    name: "my-resume",
    kind: "全栈产品 / MONOREPO",
    tagline: "一份会自己生长的在线简历。",
    description:
      "从旧版 Vue 简历站渐进重构而来：公开端、管理后台与 NestJS 服务端同处一个 Monorepo，把内容编辑、发布、导出与 AI/RAG 实验连成闭环。",
    tags: ["Next.js", "NestJS", "Turbo", "Drizzle"],
    featured: true,
    architecture: [
      { path: "apps/web", role: "公开展示 · 简历导出" },
      { path: "apps/admin", role: "内容编辑 · 发布管理" },
      { path: "apps/server", role: "鉴权 · 业务数据 · AI/RAG" },
    ],
    links: [
      {
        label: "访问在线简历",
        href: "https://resume.fridolph.top/",
      },
      {
        label: "查看源码",
        href: "https://github.com/Fridolph/my-resume",
      },
    ],
  },
  {
    id: "web-dev-handbook",
    index: "02",
    name: "web-dev-handbook",
    kind: "长期知识库 / VITEPRESS",
    tagline: "把 Web 开发的知识，连成一条可练习的路。",
    description:
      "从页面基础到全栈与 AI 的知识宝典。概念、代码、自测与面试复习放在同一张地图上，持续更新，也持续校正。",
    tags: ["VitePress", "全栈", "AI", "面试复习"],
    links: [
      {
        label: "打开知识库",
        href: "https://fridolph.github.io/web-dev-handbook/",
      },
      {
        label: "查看源码",
        href: "https://github.com/Fridolph/web-dev-handbook",
      },
    ],
  },
  {
    id: "ai-journey-fighting",
    index: "03",
    name: "AI-Journey-Fighting",
    kind: "AI 学习 / OPEN SOURCE",
    tagline: "让 AI 学习留下可以运行的证据。",
    description:
      "围绕大模型、RAG、Tool Calling、Memory 与 LangGraph 的公开学习仓库。示例、实验草稿与文档并行，保留排查、修复和复盘的过程。",
    tags: ["AI Agent", "RAG", "LangGraph"],
    links: [
      {
        label: "在线阅读",
        href: "https://fridolph.github.io/AI-Journey-Fighting/",
      },
      {
        label: "查看源码",
        href: "https://github.com/Fridolph/AI-Journey-Fighting",
      },
    ],
  },
  {
    id: "qigua",
    index: "04",
    name: "QiGua",
    kind: "浏览器插件 / SIDE PANEL",
    tagline: "把《易经》的兴趣，做成顺手的小工具。",
    description:
      "Chrome Side Panel 里的起卦工具，支持时间、硬币与姓名三种方式，展示卦名、上下卦与变卦。让传统智慧和代码在每天都能碰到的地方相遇。",
    tags: ["Chrome Extension", "JavaScript", "《易经》"],
    links: [
      {
        label: "查看源码",
        href: "https://github.com/Fridolph/QiGua",
      },
    ],
  },
  {
    id: "my-program",
    index: "05",
    name: "my-program",
    kind: "交互实验 / COLLECTION",
    tagline: "把散落的练习，收成一处能重访的展厅。",
    description:
      "项目、Demo 与交互实验的合集。用脚本扫描示例生成详情，以分类、标签、场景与难度组织内容，再沿着专题路线探索 Canvas、动画与布局。",
    tags: ["VitePress", "Canvas", "动画"],
    links: [
      {
        label: "浏览作品集",
        href: "https://fridolph.github.io/my-program/",
      },
      {
        label: "查看源码",
        href: "https://github.com/Fridolph/my-program",
      },
    ],
  },
];

export const allRepositoriesLink: ExternalLink = {
  label: "在 GitHub 看更多项目",
  href: "https://github.com/Fridolph?tab=repositories",
};
