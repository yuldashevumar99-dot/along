// Package the production app into one offline HTML file, including music and fonts.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (p) => readFileSync("dist/" + p, "utf8");
const mime = {
  webp: "image/webp",
  svg: "image/svg+xml",
  mp3: "audio/mpeg",
  woff: "font/woff",
  woff2: "font/woff2",
};
function data(p) {
  return (
    "data:" +
    mime[p.split(".").pop()] +
    ";base64," +
    readFileSync("dist/" + p).toString("base64")
  );
}
const assets = Object.fromEntries(
  readdirSync("dist")
    .filter((p) => /\.(webp|svg|mp3)$/.test(p))
    .map((p) => ["/" + p, data(p)]),
);
let page = read("index.html")
  .replace("/cat.svg", assets["/cat.svg"])
  .replace(
    /<link rel="stylesheet"[^>]+href="\/([^"]+)">/,
    (_, css) =>
      "<style>" +
      read(css).replace(
        /url\(\/?(assets\/[^)]+)\)/g,
        (_, path) => "url(" + data(path) + ")",
      ) +
      "</style>",
  )
  .replace(
    /<script type="module"[^>]+src="\/([^"]+)"><\/script>/,
    (_, js) =>
      '<script type="module">window.alongAssets=' +
      JSON.stringify(assets) +
      ";\n" +
      read(js).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
writeFileSync("Along.html", page);
