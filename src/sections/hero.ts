import { Button } from "../components/button";
import { Tag, TagList } from "../components/tag";
import { profile } from "../data/site";
import { escapeHtml } from "../lib/html";

export function renderHero(): string {
  return `
    <section class="hero" id="top" aria-labelledby="hero-title">
      <div class="shell hero__grid">
        <div class="hero__copy">
          <p class="hero__badge">
            <span class="hero__badge-dot" aria-hidden="true"></span>
            个人履历 · ${profile.year}
            <span class="hero__badge-sep" aria-hidden="true"></span>
            ${escapeHtml(profile.location)}
          </p>
          <p class="hero__who">${escapeHtml(profile.hero.greeting)}</p>
          <h1 id="hero-title" class="hero__title">
            <span>${escapeHtml(profile.hero.headline[0])}</span>
            <span class="hero__title-accent">${escapeHtml(profile.hero.headline[1])}</span>
          </h1>
          <p class="hero__role">${escapeHtml(profile.role)}</p>
          <p class="hero__intro">
            ${profile.hero.introduction
              .map((sentence) => `<span class="hero__intro-line">${escapeHtml(sentence)}</span>`)
              .join("\n")}
          </p>
          <div class="hero__actions">
            ${Button({ label: "看看我的作品", href: "#projects", variant: "primary", arrow: "down" })}
            ${Button({ label: "认识我", href: "#about", variant: "quiet" })}
          </div>
          <ul class="hero__facts" aria-label="个人速览">
            <li><strong>2016</strong><span>年入行</span></li>
            <li><strong>成都</strong><span>常驻 · 中国</span></li>
            <li><strong>全栈 × AI</strong><span>持续实践</span></li>
          </ul>
        </div>

        <div class="profile-card" role="group" aria-label="个人名片">
          <div class="profile-card__cover" aria-hidden="true">
            <span class="profile-card__top">PERSONAL DOSSIER</span>
            <span class="profile-card__top">NO. ${profile.year}</span>
            <span class="profile-card__seal">履历</span>
            <span class="profile-card__orbit profile-card__orbit--one"></span>
            <span class="profile-card__orbit profile-card__orbit--two"></span>
          </div>
          <div class="profile-card__body">
            <div class="profile-card__portrait">
              <img src="${profile.avatar.src}" width="112" height="112" alt="${escapeHtml(profile.avatar.alt)}" fetchpriority="high" />
              <span class="profile-card__status" title="持续更新中" aria-hidden="true"></span>
            </div>
            <div class="profile-card__identity">
              <p class="profile-card__name">${escapeHtml(profile.alias)}</p>
              <p>${escapeHtml(profile.name)} / 全栈工程师</p>
            </div>
            <dl class="profile-card__facts">
              <div>
                <dt>坐标</dt>
                <dd>${Tag({ label: profile.location, tone: "blue" })}</dd>
              </div>
              <div>
                <dt>关注</dt>
                <dd>${TagList(["全栈研发", "AI 应用"], { label: "关注方向", tones: ["teal", "violet"], className: "tag-list--plain" })}</dd>
              </div>
              <div>
                <dt>也在做</dt>
                <dd>${TagList(["技术写作", "传统智慧研读"], { label: "也在做", tones: ["amber", "rose"], className: "tag-list--plain" })}</dd>
              </div>
            </dl>
            <p class="profile-card__note">「${escapeHtml(profile.hero.motto)}」</p>
          </div>
        </div>
      </div>
      <div class="shell hero__foot">
        <span>持续更新 / SINCE 2016</span>
        <span class="hero__line" aria-hidden="true"></span>
        ${Button({ label: "向下浏览", href: "#projects", variant: "quiet", size: "sm", arrow: "down", className: "hero__scroll" })}
      </div>
    </section>`;
}
