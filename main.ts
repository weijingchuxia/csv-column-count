// CSV column count: one integer per input line, the number of fields
// by the brief's scanner. A double-quote toggles the in-quotes flag,
// except a doubled double-quote inside quotes, which is one literal
// quote and leaves the flag on. A comma outside quotes ends a field.
// Lines end at LF only; an empty line is one field. The flag resets
// at every LF. Bytes 0x2C and 0x22 are ASCII, so scanning the raw
// buffer is safe for UTF-8: no multi-byte continuation byte can be
// either value. Single pass, no recursion, output written once.
const fs = require("node:fs");
const path = require("node:path");
function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputFile = fs.readdirSync(inputDir).find((f) => f.endsWith(".in"));
  const id = inputFile.slice(0, -3);
  const data = fs.readFileSync(path.join(inputDir, inputFile));
  const out = [];
  let commas = 0;
  let inQuotes = false;
  let lineLen = 0;
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    lineLen++;
    if (b === 0x0a) {
      out.push(String(commas + 1) + "\n");
      commas = 0;
      inQuotes = false;
      lineLen = 0;
    } else if (b === 0x22) {
      if (inQuotes && data[i + 1] === 0x22) {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (b === 0x2c && !inQuotes) {
      commas++;
    }
  }
  if (lineLen > 0) {
    out.push(String(commas + 1) + "\n");
  }
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + ".out"), out.join(""));
}
main();
