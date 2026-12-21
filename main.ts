import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Longest palindromic substring length for buf[start..end), by Manacher's
// algorithm on raw bytes. Odd and even radii are computed separately, so no
// sentinel characters are needed and lines may contain ^, # or $ freely.
// d1 and d2 are scratch arrays reused across lines.
function longestPalindrome(buf, start, end, d1, d2) {
  const n = end - start;
  if (n <= 1) return n;
  let best = 1;

  // Odd lengths: d1[i] = number of palindromes centred at i, so the longest
  // centred there has length 2 * d1[i] - 1.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) {
      best = len;
      if (best === n) return best;
    }
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // On an odd-length line, n - 1 is the longest even length possible, so an
  // odd result that already reaches it cannot be beaten.
  if (best === n - 1 && n % 2 === 1) return best;

  // Even lengths: d2[i] = radius of the longest palindrome centred between
  // i - 1 and i, so its length is 2 * d2[i].
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) {
      best = len;
      if (best === n) return best;
    }
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }

  return best;
}

function solveFile(path) {
  const buf = readFileSync(path);
  const answers = [];

  // First pass only to size the scratch arrays to the longest line.
  let maxLine = 0;
  let lineStart = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 10) {
      if (i - lineStart > maxLine) maxLine = i - lineStart;
      lineStart = i + 1;
    }
  }
  if (buf.length - lineStart > maxLine) maxLine = buf.length - lineStart;

  const d1 = new Int32Array(Math.max(maxLine, 1));
  const d2 = new Int32Array(Math.max(maxLine, 1));

  // Every line ends in LF. The piece after the final LF is not a line, so
  // only LF-terminated pieces count, plus a trailing unterminated piece if
  // the file somehow lacks its final LF.
  lineStart = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 10) {
      answers.push(longestPalindrome(buf, lineStart, i, d1, d2));
      lineStart = i + 1;
    }
  }
  if (lineStart < buf.length) {
    answers.push(longestPalindrome(buf, lineStart, buf.length, d1, d2));
  }

  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

mkdirSync(outputDir, { recursive: true });
let entries = [];
try {
  entries = readdirSync(inputDir, { withFileTypes: true });
} catch {
  // No input directory means no test file was handed over. There is nothing
  // to answer, and exiting cleanly beats failing on an error.
  entries = [];
}
const inputs = entries
  .filter((entry) => entry.isFile() && entry.name.endsWith(".in"))
  .map((entry) => entry.name)
  .sort();
for (const name of inputs) {
  const id = name.slice(0, -3);
  writeFileSync(join(outputDir, id + ".out"), solveFile(join(inputDir, name)));
}
