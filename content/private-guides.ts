/**
 * Private investor guides. Object paths are storage keys, never public URLs.
 * Display order (not folder numbering): 01–04, then former 08 as position 5,
 * then 06 and 07. There is no Guide 05 asset in storage.
 * Import this only from server code.
 */

export const GUIDE_VIDEO_BUCKET = "guide-videos";

export type PrivateGuide = {
  id: string;
  title: string;
  objectPath: string;
};

/** Playback order shown to the visitor (1 of N uses array index). */
export const privateGuides: readonly PrivateGuide[] = [
  { id: "guide-01", title: "Introduction to UAE", objectPath: "guide-01/index.m3u8" },
  { id: "guide-02", title: "Dubai", objectPath: "guide-02/index.m3u8" },
  { id: "guide-03", title: "Abu Dhabi", objectPath: "guide-03/index.m3u8" },
  { id: "guide-04", title: "Ras Al Khaimah", objectPath: "guide-04/index.m3u8" },
  { id: "guide-08", title: "Gross Vs Net", objectPath: "guide-08/index.m3u8" },
  { id: "guide-06", title: "How and why you should Leverage", objectPath: "guide-06/index.m3u8" },
  { id: "guide-07", title: "Final One", objectPath: "guide-07/index.m3u8" },
];

const byId = new Map(privateGuides.map((guide) => [guide.id, guide]));

export function getPrivateGuide(id: string): PrivateGuide | null {
  return byId.get(id) ?? null;
}
