// `next/image` loader for the pre-sized portrait files in `public/images/`:
// `/images/dany-portrait` at 640px wide is `/images/dany-portrait-640.webp`.
export default function portraitLoader({ src, width }: { src: string; width: number }) {
  return `${src}-${width}.webp`;
}
