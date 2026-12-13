// A character named for darkness spent six hours on soup delivery,
// so the review writes itself: two stars, first person, and the
// nickname every grandmother in the kingdom now uses instead.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const review =
  "★★ He named me xXShadowXx, then sent me delivering soup to grandmothers for six hours. The guild plaque says Shadow. Every grandmother in the kingdom calls me Soup.";

const LIMIT = 199;
if (review.length < 1 || review.length > LIMIT) {
  throw new Error(`review is ${review.length} chars, gate allows 1-${LIMIT}`);
}
if (/[\r\n]/.test(review)) throw new Error("review must be one line");
if (review.trim() !== review) throw new Error("stray outer whitespace");
if (/\s{2,}/.test(review)) throw new Error("doubled whitespace inside review");

// Brief voice: stars first, character speaking as "me", one concrete
// player habit (naming vs. assigning), permanent nickname as closer.
if (!review.startsWith("★★ ")) throw new Error("must open with star rating");
if (!/\bme\b/.test(review)) throw new Error("character must speak first person");
const beats = ["xXShadowXx", "delivering soup to grandmothers", "six hours", "guild plaque says Shadow", "calls me Soup"];
for (const beat of beats) {
  if (!review.includes(beat)) throw new Error(`review lost beat: ${beat}`);
}
if (review.indexOf("xXShadowXx") > review.indexOf("calls me Soup")) {
  throw new Error("given name must precede earned nickname");
}
if (!review.endsWith("Soup.")) throw new Error("closer must land on Soup");

// Encoding guard: two stars are multibyte, so chars and bytes
// differ by design; verify the exact byte count the gate will
// measure and reject control characters hiding a second line.
const bytes = Buffer.byteLength(review, "utf8");
const expectedBytes = review.length + 4; // two ★ = 6 bytes, 2 chars
if (bytes !== expectedBytes) {
  throw new Error(`review is ${bytes} bytes, expected ${expectedBytes}`);
}
if (/[\u0000-\u001f\u007f]/.test(review)) {
  throw new Error("review carries control characters");
}
const words = review.split(/\s+/).filter(Boolean).length;
if (words < 20 || words > 40) {
  throw new Error(`review has ${words} words, expected a full one-liner`);
}
const sentences = review.split(". ").length;
if (sentences !== 3) {
  throw new Error(`review has ${sentences} sentences, expected habit + plaque + nickname`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", review, "utf8");
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== review) throw new Error("read-back mismatch");
console.log(`wrote and verified ${review.length}/${LIMIT} chars`);
