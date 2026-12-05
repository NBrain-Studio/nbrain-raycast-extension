export interface ZATCAField {
  tag: number;
  label: string;
  length: number;
  value: string;
}

const ZATCA_LABELS: Record<number, string> = {
  1: "Seller Name",
  2: "VAT Registration Number",
  3: "Invoice Timestamp (ISO 8601)",
  4: "Invoice Total (with VAT)",
  5: "VAT Total",
  6: "XML Invoice Hash (SHA-256)",
  7: "ECDSA Cryptographic Signature",
  8: "ECDSA Public Key",
  9: "Cryptographic Stamp Signature",
};

export function decodeZatcaBase64(b64: string): ZATCAField[] {
  const bytes = Buffer.from(b64.trim(), "base64");
  const fields: ZATCAField[] = [];
  let idx = 0;
  while (idx + 2 <= bytes.length) {
    const tag = bytes[idx];
    const len = bytes[idx + 1];
    const start = idx + 2;
    const end = start + len;
    if (end > bytes.length) break;
    const slice = bytes.subarray(start, end);
    const value = tag <= 5 ? slice.toString("utf8") : slice.toString("hex");
    fields.push({
      tag,
      label: ZATCA_LABELS[tag] ?? `Tag ${tag}`,
      length: len,
      value,
    });
    idx = end;
  }
  return fields;
}

export function crc16CcittFalse(payload: string): string {
  let crc = 0xffff;
  const buf = Buffer.from(payload, "utf8");
  for (const byte of buf) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function verifyEmiratesId(raw: string): { valid: boolean; expectedCheckDigit: number; formatted: string } {
  const clean = raw.replace(/[\s-]/g, "");
  if (!/^784\d{12}$/.test(clean)) {
    return { valid: false, expectedCheckDigit: -1, formatted: raw };
  }
  let total = 0;
  for (let i = 0; i < 14; i++) {
    let d = Number(clean[i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    total += d;
  }
  const expected = (10 - (total % 10)) % 10;
  return {
    valid: Number(clean[14]) === expected,
    expectedCheckDigit: expected,
    formatted: `${clean.slice(0, 3)}-${clean.slice(3, 7)}-${clean.slice(7, 14)}-${clean[14]}`,
  };
}
