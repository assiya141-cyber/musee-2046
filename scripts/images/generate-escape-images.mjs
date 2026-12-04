/**
 * Images du Cyber Escape Challenge, générées par Gemini via OpenRouter
 * (même modèle et même méthode que generate-piece-images.mjs).
 *
 *   AI_GATEWAY_API_KEY=… node scripts/images/generate-escape-images.mjs [id…] [--force]
 *   (ou OPENROUTER_API_KEY=… : même modèle, via OpenRouter)
 *
 * Sortie : public/images/cyber-escape/<id>.webp (1600 px de large au plus).
 */
import { execFile } from "node:child_process";
import { access, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sharp = createRequire(join(root, "package.json"))("sharp"); // fourni par Next.js
const OUT = join(root, "public", "images", "cyber-escape");
const MODEL = "google/gemini-nano-banana-2.1";
/** Vercel AI Gateway si sa clé est là, sinon OpenRouter : même API (compatible OpenAI), même réponse. */
const KEY = process.env.AI_GATEWAY_API_KEY || process.env.OPENROUTER_API_KEY;
const ENDPOINT = process.env.AI_GATEWAY_API_KEY
  ? "https://ai-gateway.vercel.sh/v1/chat/completions"
  : "https://openrouter.ai/api/v1/chat/completions";

/** Le style du musée (DESIGN1) : une scène éclairée dans le noir, lumière bronze. */
const STYLE = [
  "Cinematic photograph in a dark museum gallery at night.",
  "Near-black background, lit by one warm bronze-coloured light from the left side, with a faint cool blue glow as a second light;",
  "the edges of the picture melt softly into the darkness. Moody, elegant, a little mysterious, like a heist film set in a museum.",
  "Absolutely no text, letters, numbers, logos, signs or brand names anywhere in the picture.",
  "No people, no faces, no hands.",
  "Photorealistic, high detail, shallow depth of field. Wide 16:9 composition, the subject centred.",
].join(" ");

const SUBJECTS = {
  "lock-web":
    "The back storage room of a museum, seen through a door left ajar: tall shelves of archive boxes and artworks under dust sheets; in the middle, one wooden crate is open and glows softly from inside, and an old brass key lies forgotten on the floor in front of it.",
  "lock-crypto":
    "An antique bronze cipher wheel made of two concentric discs that turn on a central pin, its rings engraved with small abstract notches and dots (no letters), lying on a dark wooden table beside a folded paper note closed with a red wax seal.",
  "lock-forensics":
    "A dark server room inside a museum basement: rows of tall black server racks with tiny status lights; one rack in the centre shows a vertical column of amber warning lights and a few red ones, thin cables hanging, a faint haze in the air.",
  "vault-open":
    "A massive round vault door of dark bronze and steel, swung wide open; inside the vault, a few soft spheres of warm and pale blue light float in the darkness like glowing memories, lighting the polished metal of the door.",
};

const exists = (f) => access(f).then(() => true, () => false);

async function generate(id) {
  const body = JSON.stringify({
    model: MODEL,
    messages: [{ role: "user", content: `${STYLE}\n\nThe subject: ${SUBJECTS[id]}` }],
    modalities: ["image", "text"],
    image_config: { aspect_ratio: "16:9" },
    usage: { include: true },
  });
  // curl plutôt que fetch : certains réseaux mettent plus de 10 s à se connecter.
  const child = run(
    "curl",
    ["-sS", "--connect-timeout", "60", "--max-time", "600", ENDPOINT,
     "-H", `Authorization: Bearer ${KEY}`, "-H", "Content-Type: application/json", "--data-binary", "@-"],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  child.child.stdin.end(body);
  // Le message d'erreur de curl contient toute la commande : on y cache la clé.
  const { stdout } = await child.catch((e) => {
    throw new Error(String(e.message).replaceAll(KEY, "<clé>"));
  });
  const json = JSON.parse(stdout);
  const url = json.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!url) throw new Error(JSON.stringify(json.error ?? json).slice(0, 300));
  const png = Buffer.from(url.split(",")[1], "base64");
  await sharp(png).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(OUT, `${id}.webp`));
  return json.usage?.cost ?? 0;
}

if (!KEY) {
  console.error("Il manque la variable AI_GATEWAY_API_KEY (ou OPENROUTER_API_KEY).");
  process.exit(1);
}
const args = process.argv.slice(2);
const force = args.includes("--force");
const wanted = args.filter((a) => !a.startsWith("--"));
await mkdir(OUT, { recursive: true });
const queue = [];
for (const id of wanted.length ? wanted : Object.keys(SUBJECTS)) {
  if (force || !(await exists(join(OUT, `${id}.webp`)))) queue.push(id);
}
console.log(`${queue.length} image(s) à générer.`);
const results = await Promise.allSettled(queue.map(async (id) => [id, await generate(id)]));
let total = 0;
for (const [i, r] of results.entries()) {
  if (r.status === "fulfilled") {
    total += r.value[1];
    console.log(`ok   ${r.value[0]}  (${r.value[1].toFixed(4)} $)`);
  } else console.error(`ÉCHEC ${queue[i]}: ${r.reason.message}`);
}
console.log(`Terminé : ${total.toFixed(3)} $.`);
