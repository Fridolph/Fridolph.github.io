export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "fridolph-theme";

const THEME_COLORS: Record<Theme, string> = {
  light: "#f6f8fc",
  dark: "#0b1120",
};

/** Resolve a stored preference first, then fall back to the operating system. */
export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return prefersDark ? "dark" : "light";
}

function readStoredTheme(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // A blocked localStorage (private mode, strict privacy settings) must not
    // break the toggle; the chosen theme still applies for this page view.
  }
}

function getInitialTheme(): Theme {
  const fromMarkup = document.documentElement.dataset.theme;
  if (fromMarkup === "light" || fromMarkup === "dark") return fromMarkup;
  return resolveTheme(
    readStoredTheme(),
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
}

function syncThemeControls(theme: Theme): void {
  const button = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (!button) return;

  const nextLabel = theme === "dark" ? "浅色" : "深色";
  button.setAttribute("aria-label", `切换到${nextLabel}主题`);
  button.setAttribute("title", `切换到${nextLabel}主题`);
}

function applyTheme(theme: Theme, animate: boolean): void {
  const root = document.documentElement;
  if (
    animate &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 280);
  }
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document
    .querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);
  syncThemeControls(theme);
}

/**
 * The initial `data-theme` is written by a small inline script in index.html
 * before first paint. This controller only handles user choice and OS changes.
 */
export function initTheme(): void {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let current = getInitialTheme();

  applyTheme(current, false);

  document.querySelector<HTMLButtonElement>("[data-theme-toggle]")?.addEventListener(
    "click",
    () => {
      current = current === "dark" ? "light" : "dark";
      applyTheme(current, true);
      writeStoredTheme(current);
    },
  );

  system.addEventListener("change", (event) => {
    // A manually saved choice wins over later operating-system changes.
    const stored = readStoredTheme();
    if (stored === "light" || stored === "dark") return;
    current = resolveTheme(null, event.matches);
    applyTheme(current, false);
  });
}
