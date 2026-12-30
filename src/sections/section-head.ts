import { escapeHtml } from "../lib/html";

interface SectionHeadOptions {
  id: string;
  number: string;
  label: string;
  title: string;
  lead: string;
}

export function renderSectionHead({ id, number, label, title, lead }: SectionHeadOptions): string {
  // Data may carry intentional, punctuated line breaks; never let a balanced
  // CJK wrap split a word such as “练习” or “热爱” down the middle.
  const titleHtml = title.split("\n").map(escapeHtml).join("<br />");

  return `
    <header class="section-head" data-reveal>
      <div class="section-head__main">
        <p class="section-label">
          <span class="section-label__no">${number}</span>
          <span class="section-label__line" aria-hidden="true"></span>
          <span>${escapeHtml(label)}</span>
        </p>
        <h2 id="${id}-title" class="section-title">${titleHtml}</h2>
      </div>
      <p class="section-head__lead">${escapeHtml(lead)}</p>
    </header>`;
}
