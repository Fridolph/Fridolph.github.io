import "./styles/index.css";

import { initHobbyImages } from "./interactions/hobby-images";
import { initNavigation } from "./interactions/navigation";
import { initReveal } from "./interactions/reveal";
import { initTheme } from "./interactions/theme";
import { renderPage } from "./sections";

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("The #app mount point is missing from index.html.");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const revealEnabled =
  typeof IntersectionObserver !== "undefined" &&
  !reduceMotion.matches &&
  !window.matchMedia("print").matches;

if (revealEnabled) document.documentElement.classList.add("has-reveal");

app.innerHTML = renderPage();

initTheme();
initNavigation();
initHobbyImages();
initReveal(revealEnabled);
