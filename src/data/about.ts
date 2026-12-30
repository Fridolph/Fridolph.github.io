import type { Experience, SkillGroup } from "../types";

export const about = {
  title: "把复杂做实，\n把学习做长。",
  lead: "一份履历能放下的内容有限。比职位和年份更重要的，是我如何理解问题，又如何持续更新自己。",
  story: [
    "我是付寅生，网名 Fridolph，现居成都。2016 年入行，从内容社区的前端开发做起，后来在网络安全、医疗 SaaS 与能源科技公司负责 Web 产品研发，也带过团队。",
    "现在，我专注于全栈开发与 AI 应用落地，喜欢把复杂业务拆成清晰、可维护的系统。工作之外，我持续写技术博客、研读传统智慧，也做一些公开知识库和小工具。",
    "对我来说，简历不是一页成就清单，而是不断提问、动手、复盘后留下的路标。",
  ],
  experienceLabel: "经历 / EXPERIENCE",
  experience: [
    {
      period: "2024.08 — 至今",
      company: "成都澳昇能源科技有限责任公司",
      role: "前端开发",
      field: "能源科技 · ToC 产品",
    },
    {
      period: "2024.03 — 2024.08",
      company: "成都一蟹科技有限公司",
      role: "前端主管",
      field: "医疗合规 · SaaS",
    },
    {
      period: "2017.07 — 2024.01",
      company: "成都网思科平科技有限公司",
      role: "Web 开发",
      field: "网络安全 · ToB",
    },
    {
      period: "2016.01 — 2017.07",
      company: "四川爱礼科技有限公司",
      role: "前端开发",
      field: "内容社区 · Web / App",
    },
  ] satisfies Experience[],
  education: {
    period: "2012.09 — 2016.06",
    school: "四川大学锦江学院",
    major: "通信工程 · 本科",
  },
  skillLabel: "能力地图 / TOOLBOX",
  skills: [
    { label: "前端", items: ["Vue", "Nuxt", "React", "Next.js", "TypeScript"] },
    { label: "后端", items: ["Node.js", "NestJS", "Drizzle", "SQLite"] },
    { label: "AI 工程", items: ["RAG", "Agent", "LangGraph", "Tool Calling"] },
    { label: "协作", items: ["技术方案", "代码评审", "团队带教"] },
  ] satisfies SkillGroup[],
};
