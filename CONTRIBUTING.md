# Adding or improving a language pack

KeyStrum teaches any keyboard layout from one small JSON file. You don't need to touch the game code.

## How packs work

The game reads the **physical position** of each key, not the character the computer types, so players don't need the layout installed on their device.

Every keystroke is named by what a **US QWERTY** keyboard would type for it:

| Keystroke | Means |
|---|---|
| `"a"` | the A key position |
| `"A"` | **Shift** + the A key position |
| `";"` | the key right of L |
| `":"` | Shift + the key right of L |
| `"1"` / `"!"` | the 1 key / Shift + 1 |

A pack maps those keystrokes to what your layout actually types.

## Pack format — `web/packs/<id>.json`

```jsonc
{
  "id": "ne-traditional",          // must match the file name
  "language": "Nepali",            // English name (groups layouts in the menu)
  "native": "नेपाली",               // name in the language itself
  "layout": "Traditional",         // layout name shown on the layout chip
  "font": "Noto Sans Devanagari",  // optional: Google Font to load for this script
  "review": true,                  // optional: shows "native speakers, please suggest fixes"
  "keys": {                        // keystroke → output (one or more characters)
    "a": "ब", "A": "आ",
    "q": "त्र"
  },
  "dead": ["'"],                   // optional: dead keys (never typed alone)
  "combos": { "á": ["'", "a"] },   // optional: outputs that need several keystrokes
  "noMatch": ["#"],                // optional: keys shown on the keyboard but not used to type lesson text
  "words": ["…"],                  // 50+ common words, lowercase where the language has case
  "sentences": ["…"]               // 8+ short, everyday sentences
}
```

Lessons (home row, top row, bottom row, Shift layer, numbers, words, sentences) are built automatically from your `keys`, `words` and `sentences`. Devanagari conjuncts work naturally: `क्ष` typed as क + ् + ष becomes three notes on the highway.

## Steps

1. Copy the pack closest to yours, e.g. `web/packs/es-es.json`.
2. Fill in `keys` from your layout, then `words` and `sentences`.
3. Add the id to `web/packs/index.json`.
4. Run the checker. It confirms every word and sentence can be typed on your layout:
   ```bash
   node tools/check-packs.mjs
   ```
5. Open `web/index.html` through a local server (`npx serve web`) and play a round.
6. Open a pull request. The same check runs automatically on GitHub.

## Fixing words

Packs marked `"review": true` were written without a native-speaker check. Corrections to spelling, more natural sentences and better word lists are very welcome. Just edit the JSON and open a PR.
