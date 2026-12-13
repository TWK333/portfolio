function ascii(bytes: Uint8Array, start: number, end: number): string {
  if (bytes.length < end) return "";
  return String.fromCharCode(...bytes.slice(start, end));
}

export function matchesDeclaredMediaType(bytes: Uint8Array, type: string): boolean {
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (type === "image/png") {
    return bytes.length >= 4 && bytes[0] === 0x89 && ascii(bytes, 1, 4) === "PNG";
  }

  if (type === "image/webp") {
    return ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP";
  }

  if (type === "image/avif") {
    const ftyp = ascii(bytes, 4, 12);
    if (ftyp === "ftypavif" || ftyp === "ftypavis") return true;
    // Support multi-brand ISO BMFF containers (e.g. ftypmif1 with avif compatible brand).
    if (ftyp === "ftypmif1") {
      const headerWindow = ascii(bytes, 12, Math.min(bytes.length, 64));
      return headerWindow.includes("avif") || headerWindow.includes("avis");
    }
    return false;
  }

  if (type === "application/pdf") {
    return ascii(bytes, 0, 5) === "%PDF-";
  }

  return false;
}
