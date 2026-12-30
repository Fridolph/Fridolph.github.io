import { escapeHtml } from "../lib/html";

export type TagTone = "blue" | "teal" | "violet" | "amber" | "rose" | "slate";

export const TAG_TONES: TagTone[] = [
  "blue",
  "teal",
  "violet",
  "amber",
  "rose",
  "slate",
];

export interface TagOptions {
  label: string;
  tone?: TagTone;
  className?: string;
}

/** A compact label with a colour block; tones remain legible in both themes. */
export function Tag({
  label,
  tone = "blue",
  className = "",
}: TagOptions): string {
  const classes = ["tag", `tag--${tone}`, className].filter(Boolean).join(" ");
  return `<span class="${classes}">${escapeHtml(label)}</span>`;
}

export interface TagListOptions {
  tones?: TagTone[];
  label?: string;
  className?: string;
}

/**
 * Render a semantic list of tags. Tones can be supplied explicitly or rotate
 * through a colour set so adjacent labels are easy to scan.
 */
export function TagList(
  labels: readonly string[],
  { tones, label = "相关主题", className = "" }: TagListOptions = {},
): string {
  const classes = ["tag-list", className].filter(Boolean).join(" ");
  const items = labels
    .map((item, index) => {
      const tone = tones?.[index % tones.length] ?? TAG_TONES[index % TAG_TONES.length];
      return `<li>${Tag({ label: item, tone })}</li>`;
    })
    .join("");

  return `<ul class="${classes}" aria-label="${escapeHtml(label)}">${items}</ul>`;
}
