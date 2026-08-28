async function lerDataExif(file) {
  if (file.type !== "image/jpeg") return null;

  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);

  if (view.getUint16(0) !== 0xffd8) return null;

  let offset = 2;
  while (offset < view.byteLength) {
    const marker = view.getUint16(offset);
    if (marker === 0xffe1) {
      return parseExifSegment(view, offset + 4);
    }
    if ((marker & 0xff00) !== 0xff00) break;
    offset += 2 + view.getUint16(offset + 2);
  }
  return null;
}

function parseExifSegment(view, start) {
  if (view.getUint32(start) !== 0x45786966) return null;
  const tiffStart = start + 6;
  const little = view.getUint16(tiffStart) === 0x4949;
  const firstIfdOffset = view.getUint32(tiffStart + 4, little);
  return findDateTimeOriginal(view, tiffStart, tiffStart + firstIfdOffset, little);
}

function findDateTimeOriginal(view, tiffStart, ifdOffset, little) {
  const numEntries = view.getUint16(ifdOffset, little);
  for (let i = 0; i < numEntries; i++) {
    const entryOffset = ifdOffset + 2 + i * 12;
    const tag = view.getUint16(entryOffset, little);

    if (tag === 0x8769) {
      const subIfdOffset = tiffStart + view.getUint32(entryOffset + 8, little);
      const subEntries = view.getUint16(subIfdOffset, little);
      for (let j = 0; j < subEntries; j++) {
        const subEntryOffset = subIfdOffset + 2 + j * 12;
        if (view.getUint16(subEntryOffset, little) === 0x9003) {
          const valueOffset = subEntryOffset + 8;
          const str = readAsciiString(view, tiffStart + view.getUint32(valueOffset, little), 19);
          return parseExifDate(str);
        }
      }
    }
  }
  return null;
}

function readAsciiString(view, offset, length) {
  let str = "";
  for (let i = 0; i < length; i++) {
    const charCode = view.getUint8(offset + i);
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
  }
  return str;
}

function parseExifDate(str) {
  const match = str.match(/(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second] = match;
  return new Date(year, month - 1, day, hour, minute, second);
}