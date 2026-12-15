/**
 * Build-time responsive image variants.
 *
 * static export cannot optimize images on demand, so the custom loader in
 * lib/image-loader.ts maps an Image `width` to one of these pre-generated
 * WebP files. Run by `predev`, `prebuild`, and the Pages workflow. The
 * manifest is committed so the loader always has a complete map; the
 * generated files are ignored because they are derived artifacts.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const MANIFEST_PATH = path.join(process.cwd(), "lib", "image-variants.json");
const WIDTHS = [480, 960, 1440];
const IMAGE_RE = /\.(png|jpe?g|webp)$/i;

async function collect(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collect(full)));
    else if (IMAGE_RE.test(entry.name)) files.push(full);
  }
  return files;
}

async function isFresh(source, output) {
  try {
    const [a, b] = await Promise.all([fs.stat(source), fs.stat(output)]);
    return b.mtimeMs >= a.mtimeMs;
  } catch {
    return false;
  }
}

const files = await collect(PUBLIC_DIR);
const manifest = {};
let generated = 0;

for (const file of files) {
  const rel = "/" + path.relative(PUBLIC_DIR, file).split(path.sep).join("/");
  if (rel === "/og.png" || /@\d+w\.webp$/.test(rel)) continue;

  const metadata = await sharp(file).metadata();
  if (!metadata.width) continue;

  const variants = [];
  for (const width of WIDTHS) {
    if (width >= metadata.width) continue;
    const output = file.replace(IMAGE_RE, `@${width}w.webp`);
    if (!(await isFresh(file, output))) {
      await sharp(file)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toFile(output);
      generated += 1;
    }
    variants.push(width);
  }

  if (variants.length > 0) {
    manifest[rel] = { width: metadata.width, variants };
  }
}

await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(`[images] ${Object.keys(manifest).length} sources, ${generated} new variants`);
