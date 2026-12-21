# First to Pass: Longest Palindromic Substring

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/dankurniaone/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/dankurniaone/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

A Node 22 program for this make.fun bounty. It reads the one `.in` file in `/input` and writes `/output/<id>.out` with one answer per input line: the length of the longest palindromic substring in that line. Empty lines answer 0. Case, spaces and punctuation count exactly as written.

The work is Manacher's algorithm over the raw bytes, with odd and even radii kept separate. That runs in linear time per line and needs no sentinel characters, so lines containing `^`, `#` or `$` are fine. A full 1 MB test of 5,000 character lines finishes in about a tenth of a second locally, well inside the time limit.

Run it with `node main.ts`. For local testing, `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` can point somewhere else. Both default to `/input` and `/output`.
