const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** All page copy lives in local data files; escape it at the template boundary. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

export function revealDelay(milliseconds: number): string {
  return `style="--reveal-delay: ${milliseconds}ms"`;
}
