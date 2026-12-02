import type { StaticImageData } from "next/image";

import type { HallId } from "@/i18n/types";

import plate from "../../../public/images/collections/placeholder-hall-plate.jpg";
import ai from "../../../public/images/collections/placeholder-hall-ai.jpg";
import environment from "../../../public/images/collections/placeholder-hall-environment.jpg";
import futureInventions from "../../../public/images/collections/placeholder-hall-future-inventions.jpg";
import medicine from "../../../public/images/collections/placeholder-hall-medicine.jpg";
import space from "../../../public/images/collections/placeholder-hall-space.jpg";

/**
 * Images of the "Explore the Museum" page.
 *
 * TEMPORARY: every image below is a placeholder cut from the design
 * reference (good.jpeg). While `placeholder` is true the page tags the
 * image as provisional. To ship a final asset, import it here and set
 * `placeholder: false`. See public/images/collections/PLACEHOLDERS.md.
 */
type Asset = { src: StaticImageData; placeholder: boolean };

export const hallPlate: Asset = { src: plate, placeholder: true };

export const hallPhotos: Record<HallId, Asset> = {
  ai: { src: ai, placeholder: true },
  space: { src: space, placeholder: true },
  medicine: { src: medicine, placeholder: true },
  environment: { src: environment, placeholder: true },
  "future-inventions": { src: futureInventions, placeholder: true },
};
