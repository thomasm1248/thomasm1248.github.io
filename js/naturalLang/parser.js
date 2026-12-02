t.module(() => {

  function parse(src) {
    const out = [];
    const isAlnum = c => /[A-Za-z0-9_]/.test(c);
    const escapes = { n: "\n", t: "\t", r: "\r", "0": "\0" };
    const numRe = /-?\d+(?:\.\d+)?/y;
    let i = 0;

    while (i < src.length) {
      const c = src[i];

      if (c === "\n") { out.push({ w: "\n" }); i++; continue; }
      if (/\s/.test(c)) { i++; continue; }

      // String literal
      if (c === "'" || c === '"') {
        let s = "";
        let j = i + 1;
        for (;;) {
          if (j >= src.length) throw new SyntaxError(`Unterminated string at ${i}`);
          const d = src[j];
          if (d === "\\") {
            const e = src[j + 1];
            if (e === undefined) throw new SyntaxError(`Unterminated string at ${i}`);
            s += e in escapes ? escapes[e] : e;
            j += 2;
          } else if (d === c) {
            j++;
            break;
          } else {
            s += d;
            j++;
          }
        }
        out.push(s);
        i = j;
        continue;
      }

      // Number literal (only if not glued to following alphanumerics)
      numRe.lastIndex = i;
      const m = numRe.exec(src);
      if (m && !(i + m[0].length < src.length && isAlnum(src[i + m[0].length]))) {
        out.push(parseFloat(m[0]));
        i += m[0].length;
        continue;
      }

      // Word: cluster of alphanumerics
      if (isAlnum(c)) {
        let j = i;
        while (j < src.length && isAlnum(src[j])) j++;
        out.push({ w: src.slice(i, j) });
        i = j;
        continue;
      }

      // Any other character: a single-symbol word
      out.push({ w: c });
      i++;
    }
    return out;
  }

  return {
    parse,
  };
});
