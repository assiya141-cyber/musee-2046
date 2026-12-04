/**
 * César's cipher on any alphabet: each letter moves `shift` places along the
 * alphabet, wrapping around; anything else (spaces, digits, punctuation,
 * letters outside the alphabet) is kept as is. Used by the server to write
 * the intercepted message and by the wheel to decode it.
 */

export const LATIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** The 28 letters of the Arabic alphabet (ة, ى and the hamza forms are kept as is). */
export const ARABIC = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";

export function shiftText(text: string, alphabet: string, shift: number): string {
  const letters = Array.from(alphabet);
  const n = letters.length;
  const k = ((shift % n) + n) % n;
  return Array.from(text)
    .map((ch) => {
      const i = letters.indexOf(ch);
      return i === -1 ? ch : letters[(i + k) % n];
    })
    .join("");
}
