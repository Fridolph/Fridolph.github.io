import { describe, expect, it } from "vitest";

import { about } from "../src/data/about";
import { hobbies } from "../src/data/life";
import { allRepositoriesLink, projects } from "../src/data/projects";
import { icpRecord, profile, navItems, primaryLinks } from "../src/data/site";
import { blog, selectedReadings, writing } from "../src/data/writing";
import { renderPage } from "../src/sections";
import { renderHobbies } from "../src/sections/hobbies";

const page = renderPage();
const allLinks = [
  primaryLinks.github,
  primaryLinks.resume,
  primaryLinks.zhihu,
  icpRecord,
  allRepositoriesLink,
  blog.cta,
  writing.dao.link,
  ...selectedReadings.map((item) => ({ label: item.title, href: item.href })),
  ...writing.columns,
  ...projects.flatMap((project) => project.links),
];

describe("content model", () => {
  it("keeps the five requested navigation entries in order", () => {
    expect(navItems.map((item) => item.label)).toEqual([
      "个人项目集",
      "技术博客",
      "写作研究",
      "兴趣爱好",
      "关于我",
    ]);
    expect(navItems.map((item) => item.id)).toEqual([
      "projects",
      "blog",
      "writing",
      "hobbies",
      "about",
    ]);
  });

  it("uses a unique project index and complete project entries", () => {
    expect(new Set(projects.map((project) => project.id)).size).toBe(projects.length);
    expect(new Set(projects.map((project) => project.index)).size).toBe(projects.length);
    expect(projects.filter((project) => project.featured)).toHaveLength(1);

    for (const project of projects) {
      expect(project.name.length).toBeGreaterThan(1);
      expect(project.tagline.length).toBeGreaterThan(6);
      expect(project.description.length).toBeGreaterThan(20);
      expect(project.tags.length).toBeGreaterThanOrEqual(3);
      expect(project.links.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("keeps the main outbound destinations canonical", () => {
    expect(blog.cta.href).toBe("https://fridolph.github.io/fridolph-blog/");
    expect(writing.dao.link.href).toBe("https://fridolph.github.io/Dao/");
    expect(primaryLinks.resume.href).toBe("https://resume.fridolph.top/");
    expect(projects.find((project) => project.id === "my-resume")?.links[0]?.href).toBe(
      primaryLinks.resume.href,
    );
  });

  it("provides complete secondary sections", () => {
    expect(selectedReadings).toHaveLength(3);
    expect(writing.columns).toHaveLength(3);
    expect(hobbies).toHaveLength(6);
    expect(about.experience).toHaveLength(4);
    expect(about.skills).toHaveLength(4);
    expect(about.story.length).toBeGreaterThanOrEqual(3);
  });

  it("reserves a media slot for every hobby and accepts an optional OSS image", () => {
    expect(hobbies).toHaveLength(6);
    expect(hobbies.every((hobby) => typeof hobby.image === "string")).toBe(true);

    for (const hobby of hobbies) {
      const fallback = renderHobbies([hobby]);
      expect(fallback).toContain('class="hobby__media"');
      expect(fallback).toContain('class="hobby__placeholder"');
      expect(fallback).not.toContain("data-hobby-image");
    }

    const withPhoto = renderHobbies([
      {
        ...hobbies[0],
        image: "https://cdn.example.com/hobbies/badminton.webp",
        imageAlt: "周末球馆里的羽毛球",
      },
    ]);
    expect(withPhoto).toContain(
      'src="https://cdn.example.com/hobbies/badminton.webp"',
    );
    expect(withPhoto).toContain('alt="周末球馆里的羽毛球"');
    expect(withPhoto).toContain("data-hobby-image");
    expect(withPhoto).toContain('loading="lazy"');
  });

  it("uses secure outbound links only", () => {
    for (const link of allLinks) {
      expect(link.href, link.label).toMatch(/^https:\/\//);
      expect(link.label.trim().length, link.href).toBeGreaterThan(0);
    }
    expect(selectedReadings.every((item) => /^\d{4}\.\d{2}\.\d{2}$/.test(item.date))).toBe(true);
    expect(profile.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it("shows the ICP record and points it at the official registry", () => {
    expect(icpRecord.label).toBe("蜀ICP备2026001212号");
    expect(icpRecord.href).toBe("https://beian.miit.gov.cn/");
    expect(page).toContain(icpRecord.label);
    expect(page).toContain(`href="${icpRecord.href}"`);
  });
});

describe("rendered page", () => {
  it("renders a single h1 and one section for every nav item", () => {
    expect(page.match(/<h1\b/g)).toHaveLength(1);
    for (const line of profile.hero.headline) expect(page).toContain(line);

    for (const item of navItems) {
      expect(page).toContain(`id="${item.id}"`);
      expect(page).toContain(`href="#${item.id}"`);
    }
  });

  it("has a target for every in-page anchor", () => {
    const ids = new Set([...page.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
    const hashes = [...page.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
    expect(hashes.length).toBeGreaterThan(navItems.length);

    for (const hash of hashes) {
      expect(ids.has(hash), `Missing in-page target for #${hash}`).toBe(true);
    }
  });

  it("labels new-window links and protects their rel attribute", () => {
    const blankLinks = [...page.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((match) => match[0]);
    expect(blankLinks.length).toBeGreaterThan(15);
    for (const openingTag of blankLinks) {
      expect(openingTag).toContain('rel="noopener noreferrer"');
      expect(openingTag).toContain('href="https://');
    }

    const blankAnchors = [...page.matchAll(/<a\b([^>]*target="_blank"[^>]*)>(.*?)<\/a>/gs)];
    expect(blankAnchors).toHaveLength(blankLinks.length);
    for (const [, attributes, body] of blankAnchors) {
      // Icon-only buttons carry the hint in aria-label; text buttons carry a
      // visually hidden suffix. Both give assistive tech the same information.
      expect(`${attributes}\n${body}`).toContain("在新窗口打开");
    }
  });

  it("keeps the old 3D shelf out of the rendered homepage", () => {
    expect(page).not.toContain("WebGLRenderer");
    expect(page).not.toContain("reader-book");
    expect(page).not.toContain("3D 书架");
  });
});
