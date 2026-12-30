import { navItems, profile } from "../data/site";
import { escapeHtml } from "../lib/html";

export function renderHeader(): string {
  const links = navItems
    .map((item, index) => `
        <li>
          <a class="nav-link" href="#${item.id}" data-nav-link="${item.id}" data-index="${String(index + 1).padStart(2, "0")}">
            <span class="nav-link__index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
            ${escapeHtml(item.label)}
          </a>
        </li>`)
    .join("");

  return `
    <a class="skip-link" href="#main-content">跳到主要内容</a>
    <header class="site-header" data-site-header>
      <div class="shell header-inner">
        <a class="brand" href="#top" aria-label="${escapeHtml(profile.alias)}，返回页面顶部">
          <span class="brand__mark" aria-hidden="true">F<span></span></span>
          <span class="brand__copy">
            <span class="brand__name">${escapeHtml(profile.alias)}</span>
            <span class="brand__meta">${escapeHtml(profile.name)} · 个人履历</span>
          </span>
        </a>
        <div class="header-actions">
          <button
            class="theme-toggle"
            type="button"
            aria-label="切换到深色主题"
            title="切换到深色主题"
            data-theme-toggle
          >
            <span class="theme-toggle__icon" aria-hidden="true">
              <svg class="theme-toggle__moon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                <path d="M20.4 14.2A8.5 8.5 0 0 1 9.8 3.6 8.5 8.5 0 1 0 20.4 14.2Z" />
              </svg>
              <svg class="theme-toggle__sun" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" focusable="false">
                <circle cx="12" cy="12" r="3.7" />
                <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3 3.9 3.9M20.1 20.1l-1.4-1.4M18.7 5.3l1.4-1.4M3.9 20.1l1.4-1.4" />
              </svg>
            </span>
            <span class="theme-toggle__label" aria-hidden="true">
              <span data-theme-label="dark">深色</span>
              <span data-theme-label="light">浅色</span>
            </span>
          </button>
          <button
            class="menu-toggle"
            type="button"
            aria-expanded="false"
            aria-controls="site-nav"
            aria-label="打开导航菜单"
            data-menu-toggle
          >
            <span class="menu-toggle__icon" aria-hidden="true"><i></i><i></i></span>
            <span class="menu-toggle__label" data-menu-label>菜单</span>
          </button>
        </div>
        <nav id="site-nav" class="site-nav" aria-label="主要导航" data-site-nav>
          <ol class="nav-list">${links}</ol>
          <p class="nav-foot">${escapeHtml(profile.hero.motto)}</p>
        </nav>
      </div>
    </header>`;
}
