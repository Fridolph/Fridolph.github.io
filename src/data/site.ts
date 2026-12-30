import type { ExternalLink, NavItem } from "../types";

/**
 * 页面导航按此顺序渲染。
 * 改标签只需修改 label；改栏目锚点则同步修改 sections 中对应的 id。
 */
export const navItems: NavItem[] = [
  { id: "projects", label: "个人项目集" },
  { id: "blog", label: "技术博客" },
  { id: "writing", label: "写作研究" },
  { id: "hobbies", label: "兴趣爱好" },
  { id: "about", label: "关于我" },
];

export const profile = {
  name: "付寅生",
  alias: "Fridolph",
  role: "全栈工程师 · AI 应用实践者 · 持续写作者",
  location: "中国 · 成都",
  email: "249121486@qq.com",
  year: 2026,
  siteUrl: "https://fridolph.github.io/",
  avatar: {
    src: "/avatar.jpg",
    alt: "Fridolph 的卡通头像",
  },
  hero: {
    greeting: "你好，我是付寅生，也叫 Fridolph。",
    headline: ["写代码，", "也读经典。"],
    introduction: [
      "一名常驻成都的全栈工程师。",
      "十年间，从网页前端走到全栈与 AI 应用，也用写作梳理技术、传统智慧与生活。",
    ],
    motto: "保持好奇，持续创造。",
  },
} as const;

export const primaryLinks: Record<"github" | "resume" | "zhihu", ExternalLink> = {
  github: {
    label: "GitHub",
    href: "https://github.com/Fridolph",
  },
  resume: {
    label: "在线简历",
    href: "https://resume.fridolph.top/",
  },
  zhihu: {
    label: "知乎专栏",
    href: "https://www.zhihu.com/people/fridolph/columns",
  },
};

export const icpRecord: ExternalLink = {
  label: "蜀ICP备2026001212号",
  href: "https://beian.miit.gov.cn/",
};
