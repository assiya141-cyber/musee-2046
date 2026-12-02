import { notFound } from "next/navigation";

/**
 * Any path under a locale that matches no page answers 404 and shows that
 * locale's not-found.tsx.
 *
 * Known issue (Next 16 + Cache Components): this route's static shell is
 * prerendered with the notFound() already thrown, so the server HTML is an
 * empty error shell and the localised 404 is drawn by the client from the
 * RSC payload. Status and noindex are correct. Revisit before launch.
 * `instant = false` opts this shell-less route out of instant validation.
 */
export const instant = false;

export default function MissingPage() {
  notFound();
}
