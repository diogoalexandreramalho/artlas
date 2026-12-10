/** "Did you know?" facts for the home page, keyed by artwork slug.
 * A fact only shows when its artwork exists in the catalogue (the home page
 * skips any slug that 404s), so facts for works we don't hold yet are safe
 * to keep here. Copy from the Artlas Design artifact. */
export const ART_FACTS: { slug: string; text: string }[] = [
  {
    slug: 'mona-lisa',
    text: "The Mona Lisa was stolen from the Louvre in 1911 and stayed missing for over two years. The theft is what made it the world's most famous painting.",
  },
  {
    slug: 'the-starry-night',
    text: 'Van Gogh painted The Starry Night from memory, during the day, while staying at the asylum in Saint-Rémy-de-Provence.',
  },
  {
    slug: 'girl-with-a-pearl-earring',
    text: "Girl with a Pearl Earring isn't a portrait of a real person. It's a “tronie”, a Dutch study of an imaginary face or costume.",
  },
  {
    slug: 'the-scream',
    text: 'There is more than one Scream. Munch made two painted versions, two in pastel, and a lithograph that was printed many times.',
  },
  {
    slug: 'water-lilies',
    text: 'Monet painted around 250 versions of his water lilies, all from the pond he built in his garden at Giverny.',
  },
  {
    slug: 'guernica',
    text: 'Picasso painted Guernica, almost 8 metres wide, in roughly five weeks.',
  },
  {
    slug: 'the-great-wave-off-kanagawa',
    text: "The Great Wave is a woodblock print, so many impressions were made. That's why museums around the world each own a copy.",
  },
  {
    slug: 'the-persistence-of-memory',
    text: 'The Persistence of Memory is tiny: about 24 × 33 cm, barely bigger than a sheet of paper.',
  },
  {
    slug: 'a-sunday-on-la-grande-jatte',
    text: 'Seurat spent about two years on A Sunday on La Grande Jatte, building it from countless tiny dots of colour.',
  },
  {
    slug: 'american-gothic',
    text: "The couple in American Gothic were modelled by Grant Wood's sister, Nan, and his dentist.",
  },
  {
    slug: 'the-kiss',
    text: "Klimt's The Kiss contains real gold leaf. The Austrian state bought it in 1908, before it was even officially finished.",
  },
  {
    slug: 'las-meninas',
    text: 'In Las Meninas, Velázquez painted himself into the scene, standing at his easel and looking straight out at you.',
  },
  {
    slug: 'the-night-watch',
    text: 'The Night Watch is set in daytime. It got its name after layers of darkened varnish made the scene look like night.',
  },
  {
    slug: 'the-birth-of-venus',
    text: 'The Birth of Venus is painted on canvas, which was unusual in 15th-century Florence, where most paintings were on wooden panels.',
  },
];
