import { ExternalButton } from "../components/button";
import { type TagTone, TagList } from "../components/tag";
import { about } from "../data/about";
import { primaryLinks, profile } from "../data/site";
import { escapeHtml, revealDelay } from "../lib/html";
import { renderSectionHead } from "./section-head";

const SKILL_TONES: TagTone[][] = [
  ["blue", "blue", "blue", "blue", "blue"],
  ["teal", "teal", "teal", "teal"],
  ["violet", "violet", "violet", "violet"],
  ["amber", "amber", "amber"],
];

export function renderAbout(): string {
  const story = about.story
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");

  const experience = about.experience
    .map(
      (item) => `
        <li class="timeline__item">
          <p class="timeline__period">${escapeHtml(item.period)}</p>
          <div>
            <h3 class="timeline__role">${escapeHtml(item.role)}</h3>
            <p class="timeline__company">${escapeHtml(item.company)}</p>
            <p class="timeline__field">${escapeHtml(item.field)}</p>
          </div>
        </li>`,
    )
    .join("");

  const skills = about.skills
    .map(
      (group, index) => `
        <div class="skill-group">
          <h3>${escapeHtml(group.label)}</h3>
          ${TagList(group.items, {
            tones: SKILL_TONES[index % SKILL_TONES.length],
            label: `${group.label}能力`,
            className: "skill-group__tags",
          })}
        </div>`,
    )
    .join("");

  return `
    <section id="about" class="section about" aria-labelledby="about-title">
      <div class="shell">
        ${renderSectionHead({
          id: "about",
          number: "05",
          label: "关于我 / ABOUT",
          title: about.title,
          lead: about.lead,
        })}
        <div class="about-layout">
          <div class="about-story" data-reveal>
            ${story}
            <p class="about-motto"><span aria-hidden="true"></span>「${escapeHtml(profile.hero.motto)}」</p>
            <div class="about-actions">
              ${ExternalButton(primaryLinks.resume, { variant: "primary" })}
              ${ExternalButton(primaryLinks.github, { variant: "secondary" })}
            </div>
          </div>
          <div class="timeline" data-reveal ${revealDelay(100)}>
            <p class="panel-caption">${escapeHtml(about.experienceLabel)}</p>
            <ol class="timeline__list">${experience}</ol>
            <div class="education">
              <p class="panel-caption">教育 / EDUCATION</p>
              <div class="education__row">
                <p class="timeline__period">${escapeHtml(about.education.period)}</p>
                <p><strong>${escapeHtml(about.education.school)}</strong><span>${escapeHtml(about.education.major)}</span></p>
              </div>
            </div>
          </div>
        </div>
        <div class="skills" data-reveal>
          <p class="panel-caption">${escapeHtml(about.skillLabel)}</p>
          <div class="skills__grid">${skills}</div>
        </div>
      </div>
    </section>`;
}
