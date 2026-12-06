export type PhotoDetails = {
  found: boolean;
  device: string;
  when: string;
  where: string;
};

const EMPTY: PhotoDetails = { found: false, device: "", when: "", where: "" };

export function readPhotoDetails(bytes: Uint8Array): PhotoDetails {
  try {
    return readJpeg(bytes) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function readJpeg(bytes: Uint8Array): PhotoDetails | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    while (bytes[offset] === 0xff) offset += 1;
    const marker = bytes[offset];
    offset += 1;
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) continue;
    if (offset + 2 > bytes.length) return null;
    const size = (bytes[offset] << 8) | bytes[offset + 1];
    if (size < 2 || offset + size > bytes.length) return null;
    if (marker === 0xe1) {
      const payload = bytes.subarray(offset + 2, offset + size);
      const details = readExif(payload);
      if (details) return details;
    }
    offset += size;
  }
  return null;
}

function readExif(payload: Uint8Array): PhotoDetails | null {
  const head = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00];
  if (payload.length < 16 || !head.every((byte, index) => payload[index] === byte)) return null;
  const tiff = payload.subarray(6);
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const endian = view.getUint16(0, false);
  const le = endian === 0x4949;
  if (!le && endian !== 0x4d4d) return null;
  if (view.getUint16(2, le) !== 0x002a) return null;
  const tags = readIfd(view, view.getUint32(4, le), le);
  const exifOffset = tags.get(0x8769);
  const exif = typeof exifOffset === "number" ? readIfd(view, exifOffset, le) : new Map<number, string | number>();
  const make = text(tags.get(0x010f));
  const model = text(tags.get(0x0110));
  const when = tidyDate(
    text(exif.get(0x9003)) || text(exif.get(0x9004)) || text(tags.get(0x0132)),
  );
  const device = `${make} ${model}`.replace(/\s+/g, " ").trim();
  const where = readGps(view, tags.get(0x8825), le);
  if (!device && !when && !where) return null;
  return { found: true, device, when, where };
}

function readIfd(view: DataView, offset: number, le: boolean) {
  const tags = new Map<number, string | number>();
  if (offset <= 0 || offset + 2 > view.byteLength) return tags;
  const count = view.getUint16(offset, le);
  for (let index = 0; index < count; index += 1) {
    const entry = offset + 2 + index * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, le);
    const type = view.getUint16(entry + 2, le);
    const length = view.getUint32(entry + 4, le);
    const unit = type === 2 ? 1 : type === 3 ? 2 : type === 4 || type === 9 ? 4 : type === 5 || type === 10 ? 8 : 0;
    const bytes = unit * length;
    if (!unit || bytes <= 0 || bytes > 4096) continue;
    const inline = bytes <= 4;
    const valueOffset = inline ? entry + 8 : view.getUint32(entry + 8, le);
    if (valueOffset < 0 || valueOffset + bytes > view.byteLength) continue;
    if (type === 2) tags.set(tag, readAscii(view, valueOffset, length));
    else if (type === 3) tags.set(tag, view.getUint16(valueOffset, le));
    else if (type === 4) tags.set(tag, view.getUint32(valueOffset, le));
    else tags.set(tag, valueOffset);
  }
  return tags;
}

function readAscii(view: DataView, offset: number, length: number) {
  let text = "";
  const end = Math.min(view.byteLength, offset + length);
  for (let index = offset; index < end; index += 1) {
    const code = view.getUint8(index);
    if (code === 0) break;
    text += String.fromCharCode(code);
  }
  return text.trim();
}

function text(value: string | number | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

function tidyDate(value: string) {
  const match = value.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}:\d{2}:\d{2})/);
  if (!match) return value.trim();
  return `${match[1]}-${match[2]}-${match[3]} ${match[4]}`;
}

function readGps(view: DataView, pointer: string | number | undefined, le: boolean) {
  if (typeof pointer !== "number") return "";
  const gps = readIfd(view, pointer, le);
  const lat = coord(view, gps.get(0x0002), text(gps.get(0x0001)), le);
  const lon = coord(view, gps.get(0x0004), text(gps.get(0x0003)), le);
  if (!lat || !lon) return "";
  return `${lat}, ${lon}`;
}

function coord(view: DataView, pointer: string | number | undefined, ref: string, le: boolean) {
  if (typeof pointer !== "number" || pointer + 24 > view.byteLength) return "";
  const parts = [0, 1, 2].map((index) => {
    const at = pointer + index * 8;
    const num = view.getUint32(at, le);
    const den = view.getUint32(at + 4, le);
    return den ? num / den : 0;
  });
  const decimal = parts[0] + parts[1] / 60 + parts[2] / 3600;
  if (!Number.isFinite(decimal)) return "";
  const letter = ref.trim().slice(0, 1).toUpperCase();
  return `${decimal.toFixed(4)} ${letter}`.trim();
}
