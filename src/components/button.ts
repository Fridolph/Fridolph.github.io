import type { ExternalLink } from "../types";
import { escapeHtml } from "../lib/html";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "icon";
export type ButtonSize = "sm" | "md";
export type ButtonArrow = "up-right" | "right" | "down" | "up" | "none";

export interface ButtonOptions {
  label: string;
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: ButtonArrow;
  external?: boolean;
  iconOnly?: boolean;
  className?: string;
}

const ARROW_PATHS: Record<Exclude<ButtonArrow, "none">, string> = {
  "up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
  right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
};

function renderArrow(direction: ButtonArrow): string {
  if (direction === "none") return "";
  return [
    '<span class="button__arrow" aria-hidden="true">',
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">',
    ARROW_PATHS[direction],
    "</svg>",
    "</span>",
  ].join("");
}

/**
 * One anchor component for all actions. Internal and mail links stay in the
 * same tab; outbound links open a new one with a readable, safe annotation.
 */
export function Button({
  label,
  href,
  variant = "secondary",
  size = "md",
  arrow,
  external = false,
  iconOnly = false,
  className = "",
}: ButtonOptions): string {
  const direction = arrow ?? (external ? "up-right" : "right");
  const classes = [
    "button",
    `button--${variant}`,
    `button--${size}`,
    iconOnly ? "button--icon-only" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const safeHref = escapeHtml(href);
  const safeLabel = escapeHtml(label);
  const linkAttributes = external
    ? ' target="_blank" rel="noopener noreferrer"'
    : "";

  if (iconOnly) {
    const accessibleLabel = external ? `${label}（在新窗口打开）` : label;
    return [
      `<a class="${classes}" href="${safeHref}"${linkAttributes}`,
      ` aria-label="${escapeHtml(accessibleLabel)}" title="${safeLabel}">`,
      renderArrow(direction),
      "</a>",
    ].join("");
  }

  return [
    `<a class="${classes}" href="${safeHref}"${linkAttributes}>`,
    `<span>${safeLabel}</span>`,
    renderArrow(direction),
    external ? '<span class="sr-only">（在新窗口打开）</span>' : "",
    "</a>",
  ].join("");
}

/** External destinations share the new-window contract and arrow treatment. */
export function ExternalButton(
  link: ExternalLink,
  options: Omit<ButtonOptions, "label" | "href" | "external"> = {},
): string {
  return Button({ ...options, label: link.label, href: link.href, external: true });
}

export function MailButton(
  email: string,
  label: string,
  options: Omit<ButtonOptions, "label" | "href" | "external"> = {},
): string {
  return Button({
    arrow: "none",
    ...options,
    label,
    href: `mailto:${email}`,
  });
}
