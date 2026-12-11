// Qdrant setup for the Dejo menu search.
// Run once, after you paste QDRANT_URL and QDRANT_API_KEY into .env:
//   RESTAURANT_SLUG=dejo node qdrant/setup.mjs
//
// It creates the collection "menu_<slug>" (1536 dims, cosine, the size of
// OpenAI text-embedding-3-small) and uploads one point per dish, taken
// straight from js/app.js so the vectors can never drift from the menu.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const URL_ = process.env.QDRANT_URL;
const KEY = process.env.QDRANT_API_KEY;
const OPENAI = process.env.OPENAI_API_KEY;
// اسم المطعم = نفس الـ slug اللي في الرابط /r/<slug>
const SLUG = process.env.RESTAURANT_SLUG || "dejo";
const COLLECTION = `menu_${SLUG}`;

if (!URL_ || !KEY || !OPENAI) {
  console.error("Missing QDRANT_URL / QDRANT_API_KEY / OPENAI_API_KEY. Copy .env.example to .env and fill them.");
  process.exit(1);
}

const api = (path, body, method = "POST") =>
  fetch(`${URL_.replace(/\/$/, "")}${path}`, {
    method,
    headers: { "Content-Type": "application/json", "api-key": KEY },
    body: body ? JSON.stringify(body) : undefined
  }).then(async (r) => {
    const text = await r.text();
    if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${text}`);
    return text ? JSON.parse(text) : {};
  });

const embed = (input) =>
  fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI}` },
    body: JSON.stringify({ model: "text-embedding-3-small", input })
  }).then((r) => r.json()).then((j) => j.data.map((d) => d.embedding));

function dishesFromApp() {
  const src = readFileSync(join(root, "js/app.js"), "utf8");
  const start = src.indexOf("const DISHES = [");
  const end = src.indexOf("\n];", start);
  if (start < 0 || end < 0) throw new Error("Could not find the DISHES array in js/app.js");
  const block = src.slice(start + "const DISHES = ".length, end + 2);
  // المنيو مكتوب كـ object literal، فبنقراه كده بدل JSON
  return new Function("return " + block)();
}

const dishes = dishesFromApp();
console.log(`Found ${dishes.length} dishes in js/app.js`);

try {
  await api(`/collections/${COLLECTION}`, null, "DELETE");
} catch (e) {
  // collection did not exist yet, that is fine
}

await api(`/collections/${COLLECTION}`, {
  vectors: { size: 1536, distance: "Cosine" }
});

const points = [];
for (const d of dishes) {
  const text = [
    d.en.name, d.ar.name, d.en.desc, d.en.why, d.en.story || "",
    "country: " + d.country, "group: " + d.group,
    "ingredients: " + d.en.ing.join(", "),
    "allergens: " + (d.allergens || []).join(", "),
    d.halal ? "halal" : "",
    d.price + " EGP", d.calories + " kcal"
  ].join(" | ");
  const [vector] = await embed(text);
  points.push({
    id: Number(d.id.replace("D", "")),
    vector,
    payload: {
      restaurant: SLUG, code: d.id, country: d.country, group: d.group,
      name_ar: d.ar.name, name_en: d.en.name, price: d.price, calories: d.calories,
      protein: d.protein || null, carbs: d.carbs || null, fat: d.fat || null,
      sugar: d.sugar || null, sodium_mg: d.sodium || null, satfat_g: d.satfat || null,
      halal: d.halal !== false, pork: !!d.pork, alcohol: !!d.alc,
      allergens: d.al || [], allergens_may: d.may || [],
      diet: d.diet || [], conditions: d.cond || [], taste: d.taste || null,
      fruit: d.fr || [], text
    }
  });
}

for (let i = 0; i < points.length; i += 64) {
  await api(`/collections/${COLLECTION}/points?wait=true`, { points: points.slice(i, i + 64) }, "PUT");
  console.log(`Uploaded ${Math.min(i + 64, points.length)} / ${points.length}`);
}

console.log(`Done. Collection ${COLLECTION} is ready.`);
