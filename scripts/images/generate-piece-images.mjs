// Génère les images des 36 œuvres (et la version « en 2046 » des 18 œuvres réelles)
// avec un modèle d'image Gemini, via OpenRouter.
//
//   PowerShell :  $env:OPENROUTER_API_KEY="sk-or-..." ; node scripts/images/generate-piece-images.mjs
//   Bash       :  OPENROUTER_API_KEY=sk-or-... node scripts/images/generate-piece-images.mjs
//
// Options :
//   node scripts/images/generate-piece-images.mjs alexnet voile-proxima-2046   → seulement ces images
//   --force                                                                     → refaire même si le fichier existe
//
// Sortie : public/images/pieces/<id>.webp et <id>-2046.webp (16:9, ~1376×768).
// Coût : environ 0,04 $ par image (google/gemini-nano-banana-2.1, décembre 2026).
// Ne jamais écrire la clé dans ce fichier.

import { execFile } from "node:child_process";
import { mkdir, access } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const sharp = createRequire(join(root, "package.json"))("sharp"); // fourni par Next.js
const OUT = join(root, "public", "images", "pieces");
const MODEL = "google/gemini-nano-banana-2.1";
// OpenRouter réserve un budget par requête en cours : au-delà de 2 à la fois, une clé plafonnée à quelques dollars refuse.
const PARALLEL = 2;

/** Le style commun (DESIGN1 : la pièce éclairée dans une galerie noire). */
const STYLE = [
  "Photograph of a single precious museum piece in a dark gallery.",
  "The subject is isolated on a pure black background, lit by one warm bronze-coloured light from the left side;",
  "its far edges melt softly into the darkness. No frame, no pedestal, no glass case, no label, no caption.",
  "Absolutely no text, letters, numbers, logos or brand names anywhere in the picture.",
  "No people, no faces, no hands.",
  "Photorealistic, high detail, clean and well preserved, calm and elegant, shallow depth of field.",
  "Wide 16:9 composition. The subject is centred and fills about half of the frame;",
  "all of it stays inside the central two thirds of the width, with black space around it.",
].join(" ");

/** Les œuvres du futur (2027–2046) : un souvenir du futur, même style. */
const FUTURE = "It is an object from the future, seen in the year 2046: believable, not science-fiction kitsch.";

/** id → description du sujet. `-2046` : l'œuvre réelle telle qu'elle est devenue en 2046. */
const SUBJECTS = {
  /* ── Intelligence artificielle ── */
  imagenet:
    "An open laptop computer from 2009 (plain dark plastic, no brand), its screen glowing with a dense mosaic grid of hundreds of tiny everyday photographs: dogs, birds, cars, fruit, chairs, flowers.",
  "imagenet-2046":
    "A clear glass sphere floating in the dark, filled with thousands of tiny luminous photographs of everyday things from every culture, arranged in gentle spiralling shelves like a library of images.",
  alexnet:
    "Two identical 2011-era desktop graphics cards lying side by side, slightly angled: each has a closed black plastic shroud with a single round blower fan near one end, a green circuit board edge with gold contacts, and a metal bracket with two DVI ports. Clean, well preserved, not rusty.",
  "alexnet-2046":
    "A slim elegant wristwatch whose whole face is a tiny dark solar cell, with a faint warm glow of a neural-network pattern of dots and lines beneath its glass.",
  alphafold:
    "A large 3D-printed scientific model of a folded protein, shown as a ribbon diagram: coiled spiral helices and flat arrow-shaped sheets winding around each other, in translucent amber resin, floating.",
  "alphafold-2046":
    "A glowing designed protein molecule, rendered as a translucent ribbon sculpture, gently capturing a few tiny dark pollutant particles and breaking them into harmless light dust.",
  "ia-sobres":
    "A simple rugged smartphone lying next to a small foldable solar panel, linked by a short cable, with a little red dust on the panel's edge. The phone screen glows softly with an abstract pattern of connected dots, no writing.",
  "sceau-verite":
    "A seal stamp carved from clear glass, with an intricate luminous geometric pattern inside it, resting on a small stack of blank photographic prints.",
  "interface-neuronale":
    "A soft woven fabric headband in light grey textile, with fine copper threads and a few small flat round sensor pads sewn inside, laid in a gentle curve like a precious textile artefact.",

  /* ── Espace ── */
  philae:
    "A scale model of the Philae comet lander: a box-shaped body whose sides are covered with dark blue solar cells, a flat top, and three thin landing legs splayed out, resting slightly tilted on dark rocky ice in the shadow of a small cliff.",
  "philae-2046":
    "A hand-sized round space probe with three tiny folding legs, gently touching down on a dark rocky asteroid surface, a faint thruster glow beneath it.",
  "ondes-gravitationnelles":
    "A large polished cylindrical mirror made of fused silica glass, about as wide as a dinner plate and very thick, suspended by four extremely thin glass fibres, gleaming: the test mass of a gravitational-wave detector.",
  "ondes-gravitationnelles-2046":
    "Three small satellites in deep space, very far apart, forming a vast triangle linked by three faint thin laser beams, with a soft ripple in the starless black between them.",
  "trou-noir-m87":
    "A museum sculpture of the first image of a black hole: a blurry ring of warm orange light around a perfectly dark round shadow, brighter on its lower part, made of glowing glass and suspended in the dark.",
  "trou-noir-m87-2046":
    "A space telescope with a large hexagonal segmented golden mirror, floating in space, turned toward a distant black hole whose swirling glowing disk of gas bends the light around it.",
  "nettoyage-orbital":
    "A small boxy satellite tug with folded solar panels, its open net wrapped around a piece of broken old satellite debris, with the thin blue glowing edge of the Earth far below in one corner.",
  "village-lunaire":
    "Three rounded domed habitats printed from grey lunar dust, with visible fine printed layers and small warmly lit windows, standing on the rim of a dark crater under a black sky, long sharp shadows.",
  "voile-proxima":
    "A fingernail-sized silicon chip at the centre of a square light sail thinner than a soap bubble, almost transparent with a faint iridescent sheen, drifting in the dark. The sail is large in the frame and slightly tilted. A soft diffuse glow of laser light touches the sail from below, with no visible beam or rod.",

  /* ── Médecine ── */
  "cellules-ips":
    "A round glass laboratory culture dish filled with pink culture medium, with small round colonies of cells visible in it, lit from the side.",
  "cellules-ips-2046":
    "A small transparent bioreactor chamber glowing softly, in which a tiny clear living cornea floats, with a single drop of blood in a little glass vial beside it.",
  crispr:
    "A scientific sculpture: a DNA double helix in clear glass, with a small precise bronze molecular pair of scissors cutting it cleanly at one point.",
  "crispr-2046":
    "A slim modern single-dose injection pen lying next to a small glass vial of deep red liquid, clinical and elegant.",
  "vaccins-arnm":
    "A small glass vaccine vial with a grey stopper and an aluminium cap, filled with clear liquid, standing beside a thin syringe. The vial has no label.",
  "vaccins-arnm-2046":
    "A compact modular vaccine-making machine: a small cabinet of glass and brushed steel with a glowing bioreactor inside, and a neat row of filled vials lined up in front of it.",
  "vaccin-grippe-universel":
    "A sculpture of a flu virus particle: a sphere covered with short spikes, in dark bronze, where the stem of every spike glows softly with warm light.",
  "antibiotiques-ia":
    "A row of small glass jars of soil samples in different colours, red, brown, black and ochre, next to a petri dish where a clear ring around a pale colony stops the growth of bacteria.",
  "organes-imprimes":
    "A bioprinted human kidney, soft pinkish-red and slightly translucent, showing a delicate printed lattice of layers, floating in a clear nutrient bath inside a cylindrical glass chamber. Clinical and beautiful, not gory.",

  /* ── Environnement ── */
  perovskite:
    "A small square laboratory test solar cell: a glass plate about two centimetres wide covered with a thin dark brown-black crystalline film, with tiny metal contact strips, lying flat.",
  "perovskite-2046":
    "A sheet of paper-thin flexible solar film, dark with a subtle shimmer, gently curled like a page.",
  "accord-paris":
    "A wooden gavel resting on a thick bound document with a plain blue cover, on a dark conference table.",
  "accord-paris-2046":
    "A small glass globe of the Earth in blue and green, with thin luminous threads circling it like a calm live map, floating.",
  "bacterie-plastique":
    "A crumpled clear plastic bottle beside a small glass jar of dark mud and a petri dish with a creamy bacterial colony on it.",
  "bacterie-plastique-2046":
    "A clear glass recycling tank in which flakes of plastic slowly dissolve into a clear liquid, with a few new transparent bottles standing beside it.",
  "villes-eponges":
    "An architect's scale model of a city block: permeable pale paving, a sunken park basin holding rainwater, green planted roofs and small trees, with a few drops of rain on it.",
  "beton-respire":
    "A raw block of earthy red-grey concrete made from crushed building rubble and local clay, with tiny crystalline sparkles on its surface and a faint wisp of air drawn into it.",
  "mediterranee-propre":
    "A tall glass jar of perfectly clear blue seawater, with a few seashells and a smooth pebble at the bottom, beside a new transparent bottle.",

  /* ── Inventions du futur ── */
  "nuit-de-l-info":
    "An open 2007-era laptop on a table at night, its screen glowing with blurred unreadable lines of code, an empty coffee cup beside it, and the first pale light of sunrise at the edge of the frame.",
  "nuit-de-l-info-2046":
    "A dark glass table with a softly glowing map of the world drawn in points of light, linked by thin threads, and one extra point of light linked to a small Moon floating above it.",
  "raspberry-pi":
    "A credit-card-sized single-board computer from 2012: a green circuit board with a black chip in the middle, two stacked USB ports and an Ethernet port on one edge, a yellow round video jack, an audio jack and a full-size video port. No logos.",
  "raspberry-pi-2046":
    "An open wooden case of a children's workshop kit, neatly arranged: small circuit boards, a little screwdriver, coloured wires, a tiny motor and a few screws.",
  "e-nable":
    "A 3D-printed mechanical prosthetic hand for a child, made of bright blue and white plastic parts, with elastic cords along the fingers and small screw hinges at the joints, lying flat.",
  "e-nable-2046":
    "A sleek 3D-printed prosthetic hand for a child, with soft fingertips that glow faintly and adjustable segments that can grow with the child.",
  "ateliers-reparation":
    "An opened smartphone with all its parts laid out neatly beside it like an exploded view: battery, screen, circuit board, camera, tiny screws and a small screwdriver.",
  "maisons-terre":
    "A small rounded house of raw ochre earth, printed in visible horizontal layers, with a large printer gantry still standing above it, in a stony desert at dusk.",
  "nuit-de-l-info-40":
    "Inside a small lunar habitat at night: two laptops glowing on a table with blurred unreadable code, and through a round window the Earth rising above the grey lunar ground.",

  /* ── Humanité et société ── */
  "khan-academy":
    "A 2008-era black graphics pen tablet lying slightly angled with its plastic stylus resting across it, next to a cheap round desktop USB microphone on a small stand, the simple home kit used to record the first free online maths lessons. No brand.",
  "khan-academy-2046":
    "A small rugged children's tablet with rounded rubber corners and a thin solar strip along its frame, its screen glowing softly with simple coloured geometric shapes (a triangle, a circle, a few dots), with no writing, a faint warm sound-wave glow from its little speaker.",
  "manuscrits-tombouctou":
    "An old battered metal trunk with its lid open, packed with ancient bound manuscripts from Timbuktu: closed books in worn tooled brown goatskin leather covers with envelope flaps, tied with leather cords, a fold of indigo cloth tucked beside them. Only covers and page edges are visible, no writing.",
  "manuscrits-tombouctou-2046":
    "A closed ancient manuscript in a tooled brown goatskin leather cover lying on a thin dark glass slab; a faint grid of tiny warm points of light rises from the slab and gently scans the book, as if making its digital copy; behind it, softly out of focus, a small earthen model of a Sahel mud-brick mosque with wooden beams sticking out of its walls.",
  "be-my-eyes":
    "A 2015-era smartphone standing upright, its screen glowing with a soft blurry live camera view of a kitchen shelf (no writing), next to a folded white cane for blind people with a red band near its tip.",
  "be-my-eyes-2046":
    "A small bronze-coloured scale model of a city street corner with tiny houses and trees, over which soft concentric rings of warm light ripple along the streets like sound waves; a folded white cane with a red band lies in front of it.",
  "archive-des-voix":
    "A simple rugged smartphone lying on a small woven pandanus-leaf mat from the Pacific islands, beside a large conch shell and a string of small white shells; a faint ribbon of glowing sound waveform rises from the phone's speaker.",
  "ecole-partout":
    "A school that fits in a box: an open sturdy wooden crate holding a small solar-powered server with a few tiny green lights, a folded solar panel, and a neat stack of rugged repairable tablets with visible screws, their screens glowing with simple coloured shapes, no writing.",
  "assemblees-citoyennes":
    "A modern lottery drum for drawing citizens by lot: a clear glass sphere on a brass axle, filled with hundreds of small smooth wooden tokens of many natural wood shades, a handful spilled in front of it, one token glowing faintly warm; beside it, an architect's model of a round table encircled by a ring of tiny empty pale-wood chairs.",
};

const FUTUR_IDS = new Set([
  "ia-sobres", "sceau-verite", "interface-neuronale", "nettoyage-orbital", "village-lunaire", "voile-proxima",
  "vaccin-grippe-universel", "antibiotiques-ia", "organes-imprimes", "villes-eponges", "beton-respire",
  "mediterranee-propre", "ateliers-reparation", "maisons-terre", "nuit-de-l-info-40",
  "archive-des-voix", "ecole-partout", "assemblees-citoyennes",
]);

const exists = (f) => access(f).then(() => true, () => false);

async function generate(id) {
  const file = join(OUT, `${id}.webp`);
  const future = FUTUR_IDS.has(id) || id.endsWith("-2046");
  const body = JSON.stringify({
    model: MODEL,
    messages: [{ role: "user", content: `${STYLE}${future ? ` ${FUTURE}` : ""}\n\nThe subject: ${SUBJECTS[id]}` }],
    modalities: ["image", "text"],
    image_config: { aspect_ratio: "16:9" },
    usage: { include: true },
  });
  // curl plutôt que fetch : certains réseaux mettent plus de 10 s à se connecter.
  const child = run(
    "curl",
    ["-sS", "--connect-timeout", "60", "--max-time", "600", "https://openrouter.ai/api/v1/chat/completions",
     "-H", `Authorization: Bearer ${process.env.OPENROUTER_API_KEY}`, "-H", "Content-Type: application/json",
     "--data-binary", "@-"],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  child.child.stdin.end(body);
  // Le message d'erreur de curl contient toute la commande : on y cache la clé.
  const { stdout } = await child.catch((e) => {
    throw new Error(String(e.message).replaceAll(process.env.OPENROUTER_API_KEY, "sk-or-…"));
  });
  const json = JSON.parse(stdout);
  const url = json.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  if (!url) throw new Error(JSON.stringify(json.error ?? json).slice(0, 300));
  const png = Buffer.from(url.split(",")[1], "base64");
  await sharp(png).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(file);
  return json.usage?.cost ?? 0;
}

if (!process.env.OPENROUTER_API_KEY) {
  console.error("Il manque la variable OPENROUTER_API_KEY.");
  process.exit(1);
}
const args = process.argv.slice(2);
const force = args.includes("--force");
const wanted = args.filter((a) => !a.startsWith("--"));
const unknown = wanted.filter((id) => !(id in SUBJECTS));
if (unknown.length) {
  console.error("Inconnu :", unknown.join(", "));
  process.exit(1);
}
await mkdir(OUT, { recursive: true });

const queue = [];
for (const id of wanted.length ? wanted : Object.keys(SUBJECTS)) {
  if (force || !(await exists(join(OUT, `${id}.webp`)))) queue.push(id);
}
console.log(`${queue.length} image(s) à générer (≈ ${(queue.length * 0.037).toFixed(2)} $).`);

let total = 0;
let failed = 0;
async function worker() {
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      let cost;
      for (let attempt = 1; ; attempt++) {
        try {
          cost = await generate(id);
          break;
        } catch (e) {
          // 402 « in_flight_budget_exhausted » : on attend que les autres requêtes finissent.
          if (attempt >= 5 || !String(e.message).includes("in_flight")) throw e;
          await new Promise((r) => setTimeout(r, 20000));
        }
      }
      total += cost;
      console.log(`ok   ${id}  (${cost.toFixed(4)} $)`);
    } catch (e) {
      failed++;
      console.error(`ÉCHEC ${id}: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker));
console.log(`Terminé : ${total.toFixed(3)} $ dépensés, ${failed} échec(s).`);
