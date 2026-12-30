import { renderAbout } from "./about";
import { renderBlog } from "./blog";
import { renderContact } from "./contact";
import { renderHeader } from "./header";
import { renderHero } from "./hero";
import { renderHobbies } from "./hobbies";
import { renderProjects } from "./projects";
import { renderWriting } from "./writing";

/** Assemble the whole document as a pure string so it can also be tested in Node. */
export function renderPage(): string {
  return [
    renderHeader(),
    '<main id="main-content" tabindex="-1">',
    renderHero(),
    renderProjects(),
    renderBlog(),
    renderWriting(),
    renderHobbies(),
    renderAbout(),
    "</main>",
    renderContact(),
  ].join("\n");
}
