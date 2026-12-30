import { Button, ExternalButton } from "../components/button";
import { Tag, TagList } from "../components/tag";
import { blog, selectedReadings } from "../data/writing";
import { escapeHtml, revealDelay } from "../lib/html";
import { renderSectionHead } from "./section-head";

const READING_TONES = ["blue", "teal", "violet"] as const;

export function renderBlog(): string {
  const readings = selectedReadings
    .map(
      (item, index) => `
        <li data-reveal ${revealDelay(index * 80)}>
          <article class="reading-item">
            <time class="reading-item__date">${escapeHtml(item.date)}</time>
            <div class="reading-item__body">
              ${Tag({ label: item.category, tone: READING_TONES[index % READING_TONES.length] })}
              <h3 class="reading-item__title">${escapeHtml(item.title)}</h3>
            </div>
            ${Button({
              label: `阅读文章：${item.title}`,
              href: item.href,
              variant: "icon",
              size: "sm",
              arrow: "up-right",
              external: true,
              iconOnly: true,
              className: "reading-item__button",
            })}
          </article>
        </li>`,
    )
    .join("");

  return `
    <section id="blog" class="section blog" aria-labelledby="blog-title">
      <div class="shell">
        ${renderSectionHead({
          id: "blog",
          number: "02",
          label: "技术博客 / TECHNICAL WRITING",
          title: blog.title,
          lead: blog.lead,
        })}
        <div class="blog-layout">
          <div class="blog-manifesto" data-reveal>
            <p class="panel-caption">EDITOR'S NOTE / 写作自述</p>
            <p class="blog-manifesto__quote">
              <span>${escapeHtml(blog.pullquote[0])}</span>
              <span>${escapeHtml(blog.pullquote[1])}</span>
            </p>
            ${TagList(blog.topics, { label: "常写主题", tones: ["blue", "teal", "violet", "amber"] })}
            <div class="blog-manifesto__actions">
              ${ExternalButton(blog.cta, { variant: "primary" })}
            </div>
          </div>
          <div class="reading-list" data-reveal ${revealDelay(100)}>
            <div class="reading-list__head">
              <span>近期选读 / SELECTED NOTES</span>
              <span>${String(selectedReadings.length).padStart(2, "0")} ARTICLES</span>
            </div>
            <ol class="reading-list__items">${readings}</ol>
          </div>
        </div>
      </div>
    </section>`;
}
