import { ExternalButton } from "../components/button";
import { Tag, TagList } from "../components/tag";
import { allRepositoriesLink, projects } from "../data/projects";
import { escapeHtml, revealDelay } from "../lib/html";
import type { Project } from "../types";
import { renderSectionHead } from "./section-head";

function renderBlueprint(project: Project): string {
  const nodes = (project.architecture ?? [])
    .map(
      (node, index) => `
        <li class="blueprint__node">
          <span class="blueprint__dot" aria-hidden="true"></span>
          <span class="blueprint__number" aria-hidden="true">0${index + 1}</span>
          <strong>${escapeHtml(node.path)}</strong>
          <span class="blueprint__role">${escapeHtml(node.role)}</span>
        </li>`,
    )
    .join("");

  return `
    <div class="project-feature__visual">
      <div class="blueprint" role="img" aria-label="${escapeHtml(project.name)} 由公开端、管理后台与服务端三个应用组成">
        <div class="blueprint__bar" aria-hidden="true">
          <span class="blueprint__dots"><i></i><i></i><i></i></span>
          <span class="blueprint__prompt">~/my-resume</span>
          <span class="blueprint__count">3 APPS · 1 REPO</span>
        </div>
        <div aria-hidden="true">
          <ol class="blueprint__nodes">${nodes}</ol>
          <div class="blueprint__shared">
            <span>shared/</span><i></i><span>contracts · ui · config</span>
          </div>
          <div class="blueprint__stack">
            ${Tag({ label: "pnpm workspace", tone: "blue" })}
            ${Tag({ label: "Turbo", tone: "teal" })}
            ${Tag({ label: "Drizzle", tone: "violet" })}
          </div>
        </div>
      </div>
    </div>`;
}

function renderFeaturedProject(project: Project): string {
  const [primaryLink, ...secondaryLinks] = project.links;
  return `
    <article class="project-feature" data-reveal aria-labelledby="project-${project.id}-title">
      <div class="project-feature__copy">
        <p class="project-meta">
          <span class="project-meta__index">${escapeHtml(project.index)}</span>
          <span class="project-meta__eyebrow">FEATURED PROJECT</span>
          ${Tag({ label: project.kind, tone: "blue" })}
        </p>
        <h3 id="project-${project.id}-title" class="project-feature__title">${escapeHtml(project.name)}</h3>
        <p class="project-feature__tagline">${escapeHtml(project.tagline)}</p>
        <p class="project-feature__description">${escapeHtml(project.description)}</p>
        ${TagList(project.tags, { tones: ["blue", "teal", "violet", "amber"] })}
        <div class="project-links">
          ${primaryLink ? ExternalButton(primaryLink, { variant: "primary" }) : ""}
          ${secondaryLinks.map((link) => ExternalButton(link, { variant: "secondary" })).join("")}
        </div>
      </div>
      ${renderBlueprint(project)}
    </article>`;
}

function renderProjectCard(project: Project, position: number): string {
  return `
    <article class="project-card project-card--tone-${(position % 4) + 1}" data-reveal ${revealDelay((position % 2) * 90)} aria-labelledby="project-${project.id}-title">
      <div class="project-card__top">
        <span class="project-card__index" aria-hidden="true">${escapeHtml(project.index)}</span>
        <span class="project-card__kind">${escapeHtml(project.kind)}</span>
      </div>
      <h3 id="project-${project.id}-title" class="project-card__title">${escapeHtml(project.name)}</h3>
      <p class="project-card__tagline">${escapeHtml(project.tagline)}</p>
      <p class="project-card__description">${escapeHtml(project.description)}</p>
      ${TagList(project.tags)}
      <div class="project-card__links">
        ${project.links.map((link) => ExternalButton(link, { variant: "secondary", size: "sm" })).join("")}
      </div>
    </article>`;
}

export function renderProjects(): string {
  const featured = projects.find((project) => project.featured);
  const rest = projects.filter((project) => !project.featured);
  if (!featured) return "";

  return `
    <section id="projects" class="section projects" aria-labelledby="projects-title">
      <div class="shell">
        ${renderSectionHead({
          id: "projects",
          number: "01",
          label: "个人项目集 / SELECTED WORK",
          title: "把想法，做成\n能用的东西。",
          lead: "从解决具体问题出发，做完整的产品，也做长期维护的开源知识库。这里是我近年的几件作品。",
        })}
        ${renderFeaturedProject(featured)}
        <div class="project-grid">
          ${rest.map(renderProjectCard).join("")}
        </div>
        <div class="projects__more" data-reveal>
          <span>还有更多实验与练习，留在 GitHub。</span>
          ${ExternalButton(allRepositoriesLink, { variant: "secondary", size: "sm" })}
        </div>
      </div>
    </section>`;
}
