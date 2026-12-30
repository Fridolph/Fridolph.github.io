import { navItems } from "../data/site";

/**
 * Progressive enhancement for the header:
 * - mobile disclosure menu (keyboard, Escape, outside click, resize)
 * - scroll-spy that exposes the current section through aria-current
 */
export function initNavigation(): void {
  const header = document.querySelector<HTMLElement>("[data-site-header]");
  const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const menuLabel = document.querySelector<HTMLElement>("[data-menu-label]");
  const nav = document.querySelector<HTMLElement>("[data-site-nav]");
  if (!header || !toggle || !menuLabel || !nav) return;

  const desktopQuery = window.matchMedia("(min-width: 961px)");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
  const sections = navItems.flatMap((item) => {
    const element = document.getElementById(item.id);
    return element ? [{ id: item.id, element }] : [];
  });

  let menuOpen = false;
  let ticking = false;

  function setMenu(open: boolean, restoreFocus = false): void {
    menuOpen = open;
    toggle!.setAttribute("aria-expanded", String(open));
    toggle!.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    menuLabel!.textContent = open ? "关闭" : "菜单";
    nav!.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) {
      // Let the newly opened panel become visible before moving focus into it;
      // focusing a child of a still-hidden panel is a no-op in some browsers.
      window.requestAnimationFrame(() => {
        if (!menuOpen) return;
        // Force the new visibility state to be resolved before focus moves.
        nav!.getBoundingClientRect();
        links[0]?.focus({ preventScroll: true });
      });
    } else if (restoreFocus) {
      // Run after the anchor's default navigation so native focus handling
      // cannot immediately pull focus away from the now-closed menu.
      window.setTimeout(() => {
        if (!menuOpen) toggle!.focus({ preventScroll: true });
      }, 0);
    }
  }

  toggle.addEventListener("click", () => setMenu(!menuOpen));

  header.addEventListener("click", (event) => {
    if (!menuOpen || !(event.target instanceof Element)) return;
    if (event.target.closest("a")) {
      // Any header link closes the disclosure—not just the in-panel links.
      // Return focus after the anchor's default navigation has finished.
      setMenu(false, true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      menuOpen &&
      event.key === "Tab" &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      // Keep keyboard focus inside the open menu and its trigger. The panel
      // covers the page visually, so letting Tab escape would send focus to
      // content the visitor cannot see.
      const themeToggle = header!.querySelector<HTMLButtonElement>("[data-theme-toggle]");
      const focusable: HTMLElement[] = [toggle!, ...links];
      if (themeToggle) focusable.unshift(themeToggle);
      const currentIndex = focusable.indexOf(document.activeElement as HTMLElement);
      const step = event.shiftKey ? -1 : 1;
      const nextIndex =
        currentIndex === -1
          ? event.shiftKey
            ? focusable.length - 1
            : 0
          : (currentIndex + step + focusable.length) % focusable.length;
      event.preventDefault();
      focusable[nextIndex]?.focus({ preventScroll: true });
      return;
    }

    if (event.key === "Escape" && menuOpen) {
      event.preventDefault();
      setMenu(false, true);
    }
  });

  document.addEventListener("click", (event) => {
    if (
      menuOpen &&
      event.target instanceof Node &&
      !header.contains(event.target)
    ) {
      setMenu(false);
    }
  });

  desktopQuery.addEventListener("change", (event) => {
    if (!event.matches || !menuOpen) return;
    const focusWasOnTrigger = document.activeElement === toggle;
    setMenu(false);
    // The trigger becomes hidden at the desktop breakpoint. Move focus to a
    // visible navigation link instead of leaving it on a hidden element.
    if (focusWasOnTrigger) links[0]?.focus({ preventScroll: true });
  });

  function updateNavigation(): void {
    ticking = false;
    header!.classList.toggle("is-scrolled", window.scrollY > 12);

    const threshold = window.scrollY + header!.offsetHeight + 96;
    let currentId: string | null = null;

    for (const section of sections) {
      const top = section.element.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) currentId = section.id;
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && sections.length > 0) currentId = sections[sections.length - 1].id;

    for (const link of links) {
      if (link.dataset.navLink === currentId) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function requestUpdate(): void {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  updateNavigation();

  // The page content is rendered at runtime, so resolve a direct deep-link after
  // the section elements exist (the browser's initial anchor pass ran too early).
  if (window.location.hash) {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(targetId);
    if (target) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "start" });
      });
    }
  }
}
