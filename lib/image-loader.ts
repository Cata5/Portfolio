/**
 * Custom next/image loader for the GitHub Pages static export.
 *
 * Static export cannot use the default optimizer, so `scripts/generate-image-variants.mjs`
 * emits 480/960/1440-wide WebP copies next to the source images and this loader
 * picks the smallest copy that still covers the requested width. The original
 * file remains the fallback for SVGs, remote images, and requests above the
 * generated sizes (for example the screenshot lightbox).
 */
import { BASE_PATH } from "./base-path";
import imageVariants from "./image-variants.json";

type VariantEntry = { width: number; variants: number[] };
const variants = imageVariants as Record<string, VariantEntry>;

function variantSrc(src: string, width: number): string {
  const entry = variants[src];
  if (!entry) return src;

  const target = entry.variants.find((candidate) => candidate >= width);
  if (!target) return src;

  return src.replace(/\.(png|jpe?g|webp)$/i, `@${target}w.webp`);
}

export default function imageLoader({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith("http") || src.startsWith("data:")) return src;
  if (BASE_PATH && (src === BASE_PATH || src.startsWith(`${BASE_PATH}/`))) {
    const stripped = src.slice(BASE_PATH.length) || "/";
    return `${BASE_PATH}${variantSrc(stripped, width)}`;
  }
  return `${BASE_PATH}${variantSrc(src, width)}`;
}
