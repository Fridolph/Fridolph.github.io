import { Button, ExternalButton, MailButton } from "../components/button";
import { icpRecord, primaryLinks, profile } from "../data/site";
import { escapeHtml } from "../lib/html";

export function renderContact(): string {
  return `
    <section class="contact" aria-labelledby="contact-title">
      <div class="shell">
        <div class="contact__panel" data-reveal>
          <span class="contact__glow contact__glow--one" aria-hidden="true"></span>
          <span class="contact__glow contact__glow--two" aria-hidden="true"></span>
          <p class="panel-caption contact__eyebrow"><span class="contact__dot" aria-hidden="true"></span>LET'S STAY IN TOUCH</p>
          <div class="contact__layout">
            <h2 id="contact-title" class="contact__title">
              <span>保持好奇，</span>
              <span>持续创造。</span>
            </h2>
            <div class="contact__copy">
              <p>有合适的研发机会、技术交流，或者只是想聊聊某本书，欢迎来信。</p>
              <div class="contact__actions">
                ${MailButton(profile.email, "写封邮件", { variant: "primary", className: "contact__mail" })}
                ${Button({ label: profile.email, href: `mailto:${profile.email}`, variant: "quiet", size: "sm", arrow: "none", className: "contact__email" })}
              </div>
            </div>
          </div>
          <div class="contact__socials" role="group" aria-label="更多入口">
            ${ExternalButton(primaryLinks.github, { variant: "secondary", size: "sm" })}
            ${ExternalButton(primaryLinks.resume, { variant: "secondary", size: "sm" })}
            ${ExternalButton(primaryLinks.zhihu, { variant: "secondary", size: "sm" })}
          </div>
        </div>
        <footer class="site-footer">
          <div class="site-footer__legal">
            <span>© ${profile.year} Fridolph · ${escapeHtml(profile.name)}</span>
            <span class="site-footer__divider" aria-hidden="true">/</span>
            <a class="site-footer__icp" href="${escapeHtml(icpRecord.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(icpRecord.label)}<span class="sr-only">（在新窗口打开）</span></a>
          </div>
          <span class="site-footer__location">成都，中国 / 保持更新</span>
          ${Button({ label: "回到顶部", href: "#top", variant: "quiet", size: "sm", arrow: "up", className: "site-footer__top" })}
        </footer>
      </div>
    </section>`;
}
