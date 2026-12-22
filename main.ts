import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Reused Manacher radius scratch, grown only when a longer line shows up.
// Odd and even radii share the same backing store in two halves.
let scratch = new Int32Array(8192);

// Length of the longest palindromic substring in buf[start..end).
// Odd and even centres are handled in one interleaved sweep, so a strong
// result from either parity immediately prunes centres of the other.
function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  if (scratch.length < n * 2) {
    let cap = scratch.length;
    while (cap < n * 2) cap *= 2;
    scratch = new Int32Array(cap);
  }
  const dOdd = scratch;
  const evenBase = n;
  let best = 1;

  // Rightmost reach (inclusive, line-relative) for each parity.
  let oddL = 0;
  let oddR = -1;
  let evenL = 0;
  let evenR = -1;

  for (let i = 0; i < n; i++) {
    // Once the middle centre is behind us, a best of n - 1 cannot be
    // beaten: the only longer length is n itself, and its centre has
    // already been checked. Nothing later can change the answer.
    if (best === n - 1 && i > (n >> 1)) return best;

    const fromLeft = i;
    const fromRight = n - 1 - i;
    const nearer = fromLeft < fromRight ? fromLeft : fromRight;
    const centre = start + i;

    // Past the middle the ceiling only shrinks. Once neither parity can
    // beat the current best, no later centre can either.
    if (i > nearer && 2 * nearer + 1 <= best && 2 * (nearer + 1) <= best) {
      break;
    }

    // Odd centre at i: longest possible here is 2 * nearer + 1.
    if (2 * nearer + 1 > best) {
      let k = i > oddR ? 1 : Math.min(dOdd[oddL + oddR - i], oddR - i + 1);
      while (i - k >= 0 && i + k < n && buf[centre - k] === buf[centre + k]) {
        k++;
      }
      dOdd[i] = k;
      const len = 2 * k - 1;
      if (len > best) {
        best = len;
        if (best === n) return best;
      }
      if (i + k - 1 > oddR) {
        oddL = i - k + 1;
        oddR = i + k - 1;
      }
    } else {
      // Pruned. Radius 1 is always true, so later mirror lookups that
      // land on this centre stay safe, just less far-reaching.
      dOdd[i] = 1;
    }

    // Even centre between i - 1 and i: ceiling is 2 * min(i, n - i).
    const evenNear = i < n - i ? i : n - i;
    if (2 * evenNear > best) {
      let k =
        i > evenR
          ? 0
          : Math.min(scratch[evenBase + evenL + evenR - i + 1], evenR - i + 1);
      while (
        i - k - 1 >= 0 &&
        i + k < n &&
        buf[centre - k - 1] === buf[centre + k]
      ) {
        k++;
      }
      scratch[evenBase + i] = k;
      const len = 2 * k;
      if (len > best) {
        best = len;
        if (best === n) return best;
      }
      if (i + k - 1 > evenR) {
        evenL = i - k;
        evenR = i + k - 1;
      }
    } else {
      scratch[evenBase + i] = 0;
    }
  }
  return best;
}

function solveFile(data: Buffer): string {
  const answers: number[] = [];
  let lineStart = 0;
  // One scan over the buffer: each LF closes a line, and the bytes of
  // that line are answered in place before moving on. No split copy.
  for (;;) {
    const lf = data.indexOf(10, lineStart);
    if (lf === -1) break;
    answers.push(longestPalindrome(data, lineStart, lf));
    lineStart = lf + 1;
  }
  // A trailing piece with no LF is a line only when it holds something.
  // After a final LF (or in an empty file) there is nothing left over.
  if (lineStart < data.length) {
    answers.push(longestPalindrome(data, lineStart, data.length));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main(): void {
  if (!existsSync(inputDir)) return;
  let names: string[];
  try {
    names = readdirSync(inputDir).filter((name) => name.endsWith(".in")).sort();
  } catch {
    return;
  }
  if (names.length === 0) return;
  mkdirSync(outputDir, { recursive: true });
  for (const name of names) {
    const data = readFileSync(join(inputDir, name));
    const outName = name.slice(0, -3) + ".out";
    writeFileSync(join(outputDir, outName), solveFile(data));
  }
}

main();
