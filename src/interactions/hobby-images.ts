/**
 * If an OSS photo is temporarily unavailable, hide the broken image so the
 * illustrated placeholder underneath remains visible with the card's content.
 */
export function initHobbyImages(): void {
  const images = document.querySelectorAll<HTMLImageElement>("[data-hobby-image]");

  for (const image of images) {
    const revealFallback = (): void => {
      image.hidden = true;
    };

    image.addEventListener("error", revealFallback, { once: true });
    if (image.complete && image.naturalWidth === 0) revealFallback();
  }
}
