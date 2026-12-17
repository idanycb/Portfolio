// Writes the hero portrait at every width `next.config.ts` lists, as WebP in
// public/images/. The page crops the portrait to 4:5, so this does too.
// Run it after changing source/dany-portrait.png or the image sizes.
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const widths = [384, 640, 750, 828, 1080];
mkdirSync("public/images", { recursive: true });
for (const width of widths) {
  const height = Math.round(width * 1.25);
  await sharp("source/dany-portrait.png")
    .resize(width, height, { fit: "cover" })
    .webp({ quality: 75, effort: 6 })
    .toFile(`public/images/dany-portrait-${width}.webp`);
}
