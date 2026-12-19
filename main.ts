import { readFileSync, writeFileSync } from "node:fs";

// Bulk IBAN checksum validator: one IBAN per line -> '<CC> VALID'/'<CC> INVALID',
// 'XX INVALID' when fewer than 2 leading ASCII letters.
// Valid iff: length 15..34, /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and rotating the first
// 4 chars to the end with A-Z -> 10-35 gives a number ≡ 1 (mod 97).
// Speed: whole-file latin1 read, regex screen, rolling mod-97 (no BigInt).
const id = process.argv[2] ?? "0";
const lines = readFileSync(`/input/${id}.in`, "latin1").replace(/ /g, "").toUpperCase().split("\n");
const out: string[] = [];
const re = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;
const ccOk = /^[A-Z]{2}/;
for (const raw of lines) {
  const line = raw;
  if (line === "") continue;
  let valid = false;
  if (line.length >= 15 && line.length <= 34 && re.test(line)) {
    const s = line.slice(4) + line.slice(0, 4);
    let rem = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      const v = c >= 65 ? c - 55 : c - 48;
      rem = v > 9 ? (rem * 100 + v) % 97 : (rem * 10 + v) % 97;
    }
    valid = rem === 1;
  }
  const cc = ccOk.test(line) ? line.slice(0, 2) : "XX";
  out.push(`${cc} ${valid ? "VALID" : "INVALID"}`);
}
writeFileSync(`/output/${id}.out`, out.join("\n") + "\n");
