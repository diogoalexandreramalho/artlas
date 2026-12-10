/** `GET /cities` row: a city ranked by how many catalogued works it holds. */
export type CitySummary = {
  city: string;
  country: string | null;
  museum_count: number;
  artwork_count: number;
  image_urls: string[];
};
