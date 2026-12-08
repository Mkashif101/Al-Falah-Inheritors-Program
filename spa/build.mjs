// Builds the whole app into one self-contained HTML file (dist/tarikh-academy.html)
// so it can be shared as a clickable demo without a server.
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const js = await build({
  entryPoints: [path.join(root, "spa/main.tsx")],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "next/link": path.join(root, "spa/next-link.tsx"),
    "next/navigation": path.join(root, "spa/next-navigation.ts"),
  },
  tsconfig: path.join(root, "tsconfig.json"),
  logLevel: "warning",
});

// Inline the course posters from public/ so the single file has no external images.
let bundle = js.outputFiles[0].text;
for (const name of ["campaigns", "heroes"]) {
  const uri = `data:image/webp;base64,${readFileSync(path.join(root, `public/courses/${name}.webp`)).toString("base64")}`;
  bundle = bundle.split(`/courses/${name}.webp`).join(uri);
}

const cssIn = readFileSync(path.join(root, "app/globals.css"), "utf8");
const css = await postcss([tailwind({ base: root, optimize: { minify: true } })]).process(cssIn, {
  from: path.join(root, "app/globals.css"),
});

// Follow the viewer's theme (data-theme on <html>, else the system setting) unless the student picked one.
const theme = `(function(){var r=document.documentElement;function pick(){var t=null;try{t=JSON.parse(localStorage.getItem('ta.theme'))}catch(e){}var a=r.getAttribute('data-theme');var d=t?t==='dark':a?a==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.classList.toggle('dark',d)}pick();new MutationObserver(pick).observe(r,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',pick)})()`;

const html = `<title>Tarikh Academy</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Poppins:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500&family=Playfair+Display+SC:wght@400;700&family=Reem+Kufi:wght@500;700&display=swap">
<script>${theme}</script>
<style>${css.css}</style>
<div id="root"></div>
<script>${bundle.replace(/<\/script/gi, "<\\/script")}</script>
`;

mkdirSync(path.join(root, "dist"), { recursive: true });
writeFileSync(path.join(root, "dist/tarikh-academy.html"), html);
console.log(`dist/tarikh-academy.html  ${(html.length / 1024).toFixed(0)} KB`);
