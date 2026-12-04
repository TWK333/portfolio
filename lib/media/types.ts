export const MEDIA_KINDS = ["image", "avatar", "resume"] as const;

export type MediaKind = (typeof MEDIA_KINDS)[number];

export type MediaAsset = {
  id: string;
  filename: string;
  contentType: string;
  kind: MediaKind | string;
  size: number;
  uploadedAt?: string;
  url: string;
};
