# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ponorogo/iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/ponorogo/iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bulk IBAN validator for the make.fun bounty. `main.ts` (plain JavaScript,
run by Node.js 22) reads the single file in `/input` and writes one answer
line per input line to `/output/<id>.out`: `CC VALID` or `CC INVALID`
(`XX INVALID` when the first two non-space characters are not ASCII
letters). Spaces are stripped and letters upper-cased; a line is valid when
it is 15–34 characters, matches `CCdd[A-Z0-9]+`, and its rotated decimal
expansion is 1 mod 97. No country list or country lengths are checked.

The scan is a single byte pass driven by a precomputed mod-97 transition
table (residue × byte → residue, with sentinels for space, LF, and invalid
bytes), unrolled eight bytes at a time, with a fast path for the `CCdd`
head, length derived from byte offset, and answers written as raw bytes
into a preallocated buffer. The head's six decimal digits fold in at the
end via `10^6 mod 97 = 27`: letters are folded with `100 ≡ 3 (mod 97)`,
so validity is one lookup in a period-97 target table
(`mod === TARGET[head]`, since `27 · 18 ≡ 1 (mod 97)`), with no division
per line.
