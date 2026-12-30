import { Button, ExternalButton } from "../components/button";
import { TagList } from "../components/tag";
import { primaryLinks } from "../data/site";
import { writing } from "../data/writing";
import { escapeHtml, revealDelay } from "../lib/html";
import { renderSectionHead } from "./section-head";

export function renderWriting(): string {
  const { dao, columns } = writing;
  const columnItems = columns
    .map(
      (column, index) => `
        <li data-reveal ${revealDelay(index * 70)}>
          <article class="research-item">
            <span class="research-item__index" aria-hidden="true">${escapeHtml(column.index)}</span>
            <div class="research-item__copy">
              <h4>${escapeHtml(column.title)}</h4>
              <p>${escapeHtml(column.description)}</p>
            </div>
            ${Button({
              label: `阅读知乎专栏：${column.title}`,
              href: column.href,
              variant: "icon",
              size: "sm",
              arrow: "up-right",
              external: true,
              iconOnly: true,
              className: "research-item__button",
            })}
          </article>
        </li>`,
    )
    .join("");

  return `
    <section id="writing" class="section writing" aria-labelledby="writing-title">
      <div class="shell">
        ${renderSectionHead({
          id: "writing",
          number: "03",
          label: "写作研究 / READING & RESEARCH",
          title: writing.title,
          lead: writing.lead,
        })}
        <div class="writing-layout">
          <article class="dao-card" data-reveal aria-labelledby="dao-title">
            <span class="dao-card__glyph" aria-hidden="true">道</span>
            <p class="dao-card__overline"><span></span>${escapeHtml(dao.overline)}</p>
            <h3 id="dao-title" class="dao-card__title">
              ${escapeHtml(dao.title)}
              <span>${escapeHtml(dao.chineseTitle)}</span>
            </h3>
            <p class="dao-card__quote">「${escapeHtml(dao.quote)}」</p>
            <p class="dao-card__description">${escapeHtml(dao.description)}</p>
            ${TagList(dao.tags, { tones: ["teal", "blue", "amber", "violet"] })}
            <div class="dao-card__actions">
              ${ExternalButton(dao.link, { variant: "primary" })}
            </div>
          </article>
          <div class="research" data-reveal>
            <p class="panel-caption">ALSO WRITING ON ZHIHU / 知乎写作</p>
            <h3 class="research__title">${escapeHtml(writing.columnsTitle)}</h3>
            <p class="research__note">${escapeHtml(writing.columnsNote)}</p>
            <ol class="research-list">${columnItems}</ol>
            <div class="research__footer">
              ${ExternalButton(primaryLinks.zhihu, { variant: "secondary", size: "sm" })}
            </div>
          </div>
        </div>
      </div>
    </section>`;
}
