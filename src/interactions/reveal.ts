/**
 * Small, dependency-free entrance animation. Content is visible by default;
 * the `has-reveal` class is only added when observation is supported and the
 * visitor has not asked for reduced motion.
 */
export function initReveal(enabled: boolean): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (elements.length === 0) return;

  if (!enabled || typeof IntersectionObserver === "undefined") {
    elements.forEach((element) => element.classList.add("is-revealed"));
    document.documentElement.classList.remove("has-reveal");
    return;
  }

  try {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );

    elements.forEach((element) => observer.observe(element));
  } catch {
    elements.forEach((element) => element.classList.add("is-revealed"));
    document.documentElement.classList.remove("has-reveal");
  }
}
