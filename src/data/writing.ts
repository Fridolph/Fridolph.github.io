import type { ExternalLink, ReadingItem, WritingColumn } from "../types";

export const blog = {
  title: "把走过的路，写成路标。",
  lead: "技术博客「霪霖笙箫」。记录前端、后端与 AI 工程的实践，也保留学习中的判断、弯路与复盘。",
  pullquote: ["先写下来，", "再谈想清楚。"],
  topics: ["全栈与工程化", "NestJS / Node.js", "AI 应用实践", "前端与性能"],
  cta: {
    label: "阅读技术博客",
    href: "https://fridolph.github.io/fridolph-blog/",
  } satisfies ExternalLink,
};

export const selectedReadings: ReadingItem[] = [
  {
    date: "2026.12.20",
    category: "全栈 · 学习",
    title: "从前端到全栈与 AI 应用：我的学习与知识地图",
    href: "https://fridolph.github.io/fridolph-blog/posts/2026-12-20__backend-path-1/",
  },
  {
    date: "2026.06.16",
    category: "AI · 排错",
    title: "GraphRAG 的一次静默失败",
    href: "https://fridolph.github.io/fridolph-blog/posts/2026-06-16__neo4j-graphrag/",
  },
  {
    date: "2025.06.28",
    category: "前端 · 性能",
    title: "重新认识前端缓存",
    href: "https://fridolph.github.io/fridolph-blog/posts/2025-06-28__fe-cache/",
  },
];

export const writing = {
  title: "在旧典里，\n练习今天的思考。",
  lead: "写代码之外，我持续研读《易经》、道家与古典文本，也把阅读整理成公开的知识入口。",
  dao: {
    overline: "TRADITIONAL WISDOM / 持续更新",
    title: "Dao",
    chineseTitle: "传统智慧研读",
    quote: "不急着给答案，先把门打开。",
    description:
      "一个给现代人的传统智慧入口站。从《道德经》《易经》与古典文本出发，以原文、关键词和分题解释，陪读者把一部经典慢慢读懂。",
    tags: ["《道德经》", "易学基础", "六十四卦", "古典阅读"],
    link: {
      label: "走进传统智慧研读",
      href: "https://fridolph.github.io/Dao/",
    } satisfies ExternalLink,
  },
  columnsTitle: "读书，也读史；写技术，也写日常。",
  columnsNote: "知乎是另一张书桌，存放那些还在继续的问题。",
  columns: [
    {
      index: "01",
      title: "读史学易",
      label: "读史学易",
      href: "https://www.zhihu.com/column/c_2029126810923804341",
      description: "借六十四卦的结构，读历史人物在变化中的处境与选择。",
    },
    {
      index: "02",
      title: "传统智慧体系",
      label: "传统智慧体系",
      href: "https://www.zhihu.com/column/c_2072270279200477976",
      description: "从道、阴阳、五行到干支与历法，用现代语言梳理传统智慧。",
    },
    {
      index: "03",
      title: "阅读与随笔",
      label: "阅读与随笔",
      href: "https://www.zhihu.com/column/c_2017567493422605646",
      description: "从读书和日常出发，把尚未想完的问题慢慢写到纸上。",
    },
  ] satisfies WritingColumn[],
};
