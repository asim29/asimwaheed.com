// Pixel size of a lossy WebP, read from its VP8 key frame header (RFC 6386 §9.1).
export function webpSize(bytes) {
  if (bytes.toString("latin1", 12, 16) !== "VP8 ") {
    throw new Error("not a lossy WebP without an extended header");
  }
  return {
    width: bytes.readUInt16LE(26) % 0x4000,
    height: bytes.readUInt16LE(28) % 0x4000,
  };
}
