import type { StaticImageData } from "next/image";

import type { HallId } from "@/i18n/types";

import plate from "../../../public/images/collections/placeholder-hall-plate.jpg";
import ai from "../../../public/images/collections/hall-ai.webp";
import environment from "../../../public/images/collections/hall-environment.webp";
import futureInventions from "../../../public/images/collections/hall-future-inventions.webp";
import humanity from "../../../public/images/collections/hall-humanity.webp";
import medicine from "../../../public/images/collections/hall-medicine.webp";
import space from "../../../public/images/collections/hall-space.webp";

/**
 * Images of the "Explore the Museum" page.
 *
 * The six halls' pictures are final (AI-generated, approved by the team,
 * 4:3 WebP, no text). The hall plate is still a placeholder cut from the
 * design reference (good.jpeg): while `placeholder` is true the page tags the
 * image as provisional. See public/images/collections/PLACEHOLDERS.md.
 */
type Asset = { src: StaticImageData; placeholder: boolean };

export const hallPlate: Asset = { src: plate, placeholder: true };

export const hallPhotos: Record<HallId, Asset> = {
  ai: { src: ai, placeholder: false },
  space: { src: space, placeholder: false },
  medicine: { src: medicine, placeholder: false },
  environment: { src: environment, placeholder: false },
  "future-inventions": { src: futureInventions, placeholder: false },
  humanity: { src: humanity, placeholder: false },
};
