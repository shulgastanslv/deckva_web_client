const collections = [
  ["01-run-club", "Run Club"],
  ["02-coffee", "Coffee"],
  ["03-pasta", "Pasta"],
  ["04-portrait", "Portrait"],
  ["05-playlist", "Playlist"],
  ["06-surf", "Surf"],
  ["07-interiors", "Interiors"],
  ["08-italy", "Italy"],
  ["09-wardrobe", "Wardrobe"],
  ["10-alpine", "Alpine"],
] as const;

export function carouselSlides(id: (typeof collections)[number][0]) {
  return ["01", "02", "03", "04"].map(
    (frame) => `/landing/carousels/${id}/${frame}.webp`,
  );
}

export const landingCarousels = collections.map(([id, title]) => {
  const slides = carouselSlides(id);
  return { id, title, slides, cover: slides[0] };
});
