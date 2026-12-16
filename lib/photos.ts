import type { City } from "./catalog";
import { featured } from "./geography";
import photos from "../data/photos.json";

export type Photograph = {
  src: string;
  thumb: string;
  provider: "wikimedia" | "unsplash";
  authorUrl?: string;
  title: string;
  author: string;
  license: string;
  link: string;
  url: string;
};

type CatalogPhoto = Omit<Photograph, "provider"> & { provider: string };
const gallery: Record<string, CatalogPhoto[]> = photos;

export function hasGallery(id: string) {
  return Boolean(gallery[id]?.length);
}

export function photoKey(city: City) {
  // Census and GeoNames use distinct city centers for Los Angeles, CA.
  if (city.id === "u0644000") return "g5368361";
  return featured[city.id] ?? city.id;
}

export function photographs(city: City) {
  return (gallery[photoKey(city)] ?? []).filter(
    (photo): photo is Photograph => photo.provider === "wikimedia" || photo.provider === "unsplash",
  );
}

export function cover(city: City, positions: Record<string, number>) {
  const options = photographs(city);
  return options[positions[photoKey(city)] ?? 0];
}
