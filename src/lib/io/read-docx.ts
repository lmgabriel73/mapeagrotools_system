function decodeXmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const stream = new Blob([copy])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  const buf = await new Response(stream).arrayBuffer();
  return new Uint8Array(buf);
}

async function readZipEntry(
  buffer: ArrayBuffer,
  targetName: string
): Promise<Uint8Array | null> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder("utf-8");

  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return null;

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);

  for (let i = 0; i < totalEntries; i++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const method = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);

    const entryName = decoder.decode(
      bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen)
    );
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (entryName !== targetName) continue;
    if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) return null;

    const localNameLen = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

    if (method === 0) return rawSlice;
    if (method === 8) return inflateRaw(rawSlice);
    throw new Error(`Método de compressão ZIP não suportado: ${method}`);
  }

  return null;
}

export async function extractTextFromDocx(file: File): Promise<string> {
  const xmlBytes = await readZipEntry(
    await file.arrayBuffer(),
    "word/document.xml"
  );
  if (!xmlBytes) {
    throw new Error("word/document.xml não encontrado no arquivo .docx.");
  }

  const xml = new TextDecoder("utf-8").decode(xmlBytes);
  const paragraphs = xml.split(/<\/w:p>/i);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const cleaned = para
      .replace(/<w:tab\b[^>]*\/>/gi, " ")
      .replace(/<w:br\b[^>]*\/>/gi, "\n");
    const runs = Array.from(
      cleaned.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/gi)
    ).map((m) => decodeXmlEntities(m[1]));

    const text = runs.join("").replace(/\s+/g, " ").trim();
    if (text) lines.push(text);
  }

  return lines.join("\n");
}
