import type { TagTone } from "../components/tag";
import type { Hobby } from "../types";
import { hobbies } from "../data/life";
import { escapeHtml, revealDelay } from "../lib/html";
import { renderSectionHead } from "./section-head";

const HOBBY_TONES: TagTone[] = ["blue", "amber", "rose", "violet", "teal", "slate"];

const HOBBY_ICONS = [
  // Shuttlecock: feathered skirt, ribs, and cork
  '<path d="M15 14.6 6 9.7l3.9-4.5 7.5 7.2z"/><path d="m14.5 14.2-6.5-6.1M13.6 15l-7.2-3.8M16 13.3l-7-6.3"/><circle cx="17.2" cy="17.1" r="2.2"/>',
  // Baseball: two inward-curving seams and their stitches
  '<circle cx="12" cy="12" r="8.5"/><path d="M7.3 4.8c3.6 4.2 3.6 10.2 0 14.4M16.7 4.8c-3.6 4.2-3.6 10.2 0 14.4"/><path d="m5.5 8.5 2.3 1M5.2 12h2.2M5.7 15.5l2.2-.8M18.5 8.5l-2.3 1M18.8 12h-2.2M18.3 15.5l-2.2-.8"/>',
  // Camera
  '<path d="M3.5 8.5h3l1.2-2h6.6l1.2 2h4.9v10h-17z"/><circle cx="12" cy="13.5" r="3.3"/><path d="M17 11.2h.1"/>',
  // Music notes
  '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M9 10l10-2"/>',
  // Compass
  '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5.1-5 2 2-5.2z"/>',
  // Open book
  '<path d="M12 7c-2-1.5-4.6-2.2-8-2v12c3.4-.2 6 .5 8 2 2-1.5 4.6-2.2 8-2V5c-3.4-.2-6 .5-8 2Z"/><path d="M12 7v12"/>',
];

function renderHobbyMedia(hobby: Hobby, icon: string): string {
  const imageUrl = hobby.image?.trim() ?? "";
  const imageAlt = hobby.imageAlt?.trim() || `${hobby.name}主题图片`;

  return `
    <div class="hobby__media">
      <div class="hobby__placeholder" aria-hidden="true">
        <svg class="hobby__art" viewBox="0 0 24 24" width="76" height="76" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" focusable="false">${icon}</svg>
      </div>
      ${
        imageUrl
          ? `<img class="hobby__image" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(imageAlt)}" loading="lazy" decoding="async" data-hobby-image />`
          : ""
      }
      <div class="hobby__overlay">
        <div class="hobby__overlay-top">
          <span class="hobby__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${icon}</svg>
          </span>
          <span class="hobby__index">${escapeHtml(hobby.index)}</span>
        </div>
        <span class="hobby__english">${escapeHtml(hobby.english)}</span>
      </div>
    </div>`;
}

export function renderHobbies(items: Hobby[] = hobbies): string {
  const cards = items
    .map(
      (hobby, index) => `
        <article class="hobby hobby--${HOBBY_TONES[index % HOBBY_TONES.length]}" data-reveal ${revealDelay((index % 3) * 80)}>
          ${renderHobbyMedia(hobby, HOBBY_ICONS[index % HOBBY_ICONS.length])}
          <div class="hobby__body">
            <h3 class="hobby__name">${escapeHtml(hobby.name)}</h3>
            <p class="hobby__description">${escapeHtml(hobby.description)}</p>
          </div>
        </article>`,
    )
    .join("");

  return `
    <section id="hobbies" class="section hobbies" aria-labelledby="hobbies-title">
      <div class="shell">
        ${renderSectionHead({
          id: "hobbies",
          number: "04",
          label: "兴趣爱好 / OFF THE CLOCK",
          title: "工作之外，\n热爱具体的生活。",
          lead: "球场教我节奏，镜头让我停一停。它们不在技能栏里，却同样塑造了我看世界的方式。",
        })}
        <div class="hobbies__grid">${cards}</div>
      </div>
    </section>`;
}
