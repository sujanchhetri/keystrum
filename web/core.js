/* KeyStrum core — keyboard positions, language-pack compiler and text tokenizer.
   Shared by the game (index.html) and the pack validator (tools/check-packs.mjs).

   A keystroke is named by the character a US QWERTY keyboard would type for it:
   "a" = the A position, "A" = Shift + the A position, ";" = the key right of L, " " = space.
   Packs map those keystrokes to what the layout really types. */
(function (g) {
  const US_N = "`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./";
  const US_S = "~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?";

  // Physical key codes (KeyboardEvent.code) → base position
  const CODE = { Space: ' ', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
    Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
  for (let i = 0; i < 10; i++) CODE['Digit' + i] = String(i);
  for (const c of 'abcdefghijklmnopqrstuvwxyz') CODE['Key' + c.toUpperCase()] = c;

  // Which finger (lane 0–7) presses each base position
  const FINGER_KEYS = ['`1qaz', '2wsx', '3edc', '45rtfgvb', '67yuhjnm', '8ik,', '9ol.', "0-=p[]\\;'/"];
  const LANE = { ' ': -1 };
  FINGER_KEYS.forEach((k, i) => { for (const c of k) LANE[c] = i; });

  const ROWS = { num: "`1234567890-=", top: "qwertyuiop[]\\", home: "asdfghjkl;'", bot: "zxcvbnm,./" };

  function stroke(id) {
    if (id === ' ') return { id, pos: ' ', sh: false, lane: -1 };
    let i = US_N.indexOf(id);
    if (i >= 0) return { id, pos: id, sh: false, lane: LANE[id] };
    i = US_S.indexOf(id);
    if (i >= 0) return { id, pos: US_N[i], sh: true, lane: LANE[US_N[i]] };
    return null;
  }
  const idFor = (pos, sh) => pos === ' ' ? ' ' : (sh ? US_S[US_N.indexOf(pos)] : pos);

  function compile(pack) {
    const label = { ' ': ' ' };
    for (const [id, o] of Object.entries(pack.keys || {})) {
      if (o == null || o === '' || !stroke(id)) continue;
      label[id] = o.normalize('NFC');
    }
    const skip = new Set([...(pack.dead || []), ...(pack.noMatch || [])]);
    const out = { ' ': [' '] };
    for (const [id, o] of Object.entries(label)) {
      if (id === ' ' || skip.has(id)) continue;
      const cur = out[o];
      // prefer the unshifted key if two keys type the same thing
      if (!cur || (cur.length === 1 && stroke(cur[0]).sh && !stroke(id).sh)) out[o] = [id];
    }
    for (const [o, ids] of Object.entries(pack.combos || {})) out[o.normalize('NFC')] = ids;
    const maxLen = Math.max(...Object.keys(out).map(k => k.length));
    return Object.assign({}, pack, { label, out, maxLen, dead: new Set(pack.dead || []), skip });
  }

  // Split text into units (the smallest pieces a layout can type) with their keystrokes.
  function tokenize(cp, text) {
    text = String(text).normalize('NFC');
    const units = [], bad = [];
    let i = 0;
    while (i < text.length) {
      let m = null;
      for (let L = Math.min(cp.maxLen, text.length - i); L > 0; L--) {
        const s = text.substr(i, L);
        if (cp.out[s]) { m = s; break; }
      }
      if (m) { units.push({ text: m, ids: cp.out[m] }); i += m.length; }
      else { bad.push(text[i]); i++; }
    }
    return { units, bad };
  }

  // Combining marks (matras, halant…) are shown on a dotted circle so they are visible alone
  const isMark = s => /^\p{M}/u.test(s);
  const show = s => (isMark(s) ? '◌' + s : s);

  g.KSCore = { US_N, US_S, CODE, LANE, ROWS, FINGER_KEYS, stroke, idFor, compile, tokenize, isMark, show };
})(typeof window !== 'undefined' ? window : globalThis);
