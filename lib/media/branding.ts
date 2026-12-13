export const brandFields = [
  "logoUrl",
  "faviconUrl",
  "skyBackgroundUrl",
] as const;
export type BrandField = (typeof brandFields)[number];
export const defaultBranding: Record<BrandField, string> = {
  logoUrl: "",
  faviconUrl: "",
  skyBackgroundUrl: "",
};
export const brandImagePath = /^\/api\/media\/[a-f0-9]{24}$/;
