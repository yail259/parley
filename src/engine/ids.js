// Stable ids for counterpart paragraphs. Pure and synchronous, so the same id comes
// out in the browser, in tests and in the audio build script.

const SEPARATOR = '\u001f';

// cyrb53: a small, well-distributed 53-bit string hash.
function hash(text) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Id of one spoken paragraph: speaker + delivery style + exact text. */
const lineId = (speaker, style, text) => 'ln_' + hash([speaker, style ?? '', text].join(SEPARATOR));

/** Id of the words alone: speaker + exact text, the same in every style. */
const textId = (speaker, text) => 'tx_' + hash([speaker, text].join(SEPARATOR));

export { hash, lineId, textId };
