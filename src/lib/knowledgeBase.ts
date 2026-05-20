/**
 * Knowledge Base — chunks text từ tài liệu admin upload (PDF/DOCX/XLSX),
 * lưu file JSON, search bằng TF-IDF khi user chat.
 *
 * Khi cần độ chính xác cao: thay buildIndex/search bằng embedding API.
 */

import { promises as fs } from "fs";
import path from "path";
import { buildIndex, search, type SearchIndex } from "@/lib/textSearch";

const KB_FILE = path.join(process.cwd(), "data", "knowledge.json");

export interface KbChunk {
  id: string;          // unique
  source: string;      // tên file gốc
  sourceId: string;    // id của doc (group các chunk cùng source)
  title?: string;      // tiêu đề chunk (heading, sheet name...)
  text: string;        // nội dung
  createdAt: string;
}

export interface KbDocument {
  id: string;
  source: string;
  filename: string;
  fileType: "pdf" | "docx" | "xlsx" | "txt";
  uploadedAt: string;
  chunkCount: number;
  totalChars: number;
  description?: string;
}

interface KbState {
  documents: KbDocument[];
  chunks: KbChunk[];
}

async function readState(): Promise<KbState> {
  try {
    const raw = await fs.readFile(KB_FILE, "utf8");
    return JSON.parse(raw) as KbState;
  } catch {
    return { documents: [], chunks: [] };
  }
}

async function writeState(state: KbState) {
  await fs.mkdir(path.dirname(KB_FILE), { recursive: true });
  await fs.writeFile(KB_FILE, JSON.stringify(state, null, 2), "utf8");
}

export async function listDocuments(): Promise<KbDocument[]> {
  const s = await readState();
  return s.documents.sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  );
}

export async function addDocument(input: {
  source: string;
  filename: string;
  fileType: KbDocument["fileType"];
  chunks: { title?: string; text: string }[];
  description?: string;
}): Promise<KbDocument> {
  const state = await readState();
  const docId = `kb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const totalChars = input.chunks.reduce((acc, c) => acc + c.text.length, 0);

  const doc: KbDocument = {
    id: docId,
    source: input.source,
    filename: input.filename,
    fileType: input.fileType,
    uploadedAt: now,
    chunkCount: input.chunks.length,
    totalChars,
    description: input.description,
  };
  state.documents.push(doc);

  for (let i = 0; i < input.chunks.length; i++) {
    state.chunks.push({
      id: `${docId}_c${i}`,
      sourceId: docId,
      source: input.source,
      title: input.chunks[i].title,
      text: input.chunks[i].text,
      createdAt: now,
    });
  }
  await writeState(state);
  invalidateKbIndex();
  return doc;
}

export async function deleteDocument(docId: string): Promise<void> {
  const state = await readState();
  state.documents = state.documents.filter((d) => d.id !== docId);
  state.chunks = state.chunks.filter((c) => c.sourceId !== docId);
  await writeState(state);
  invalidateKbIndex();
}

// ===== Search =====

let _kbIndex: SearchIndex | null = null;
let _kbIndexedAt = 0;
let _kbChunkMap: Map<string, KbChunk> = new Map();
const REBUILD_INTERVAL_MS = 60_000;

export function invalidateKbIndex() {
  _kbIndex = null;
}

async function getKbIndex(): Promise<SearchIndex> {
  const now = Date.now();
  if (_kbIndex && now - _kbIndexedAt < REBUILD_INTERVAL_MS) return _kbIndex;
  const state = await readState();
  _kbChunkMap = new Map(state.chunks.map((c) => [c.id, c]));
  _kbIndex = buildIndex(
    state.chunks.map((c) => ({
      id: c.id,
      text: [c.title ?? "", c.text].join(" "),
    })),
  );
  _kbIndexedAt = now;
  return _kbIndex;
}

export interface KbSearchHit {
  chunkId: string;
  source: string;
  title?: string;
  text: string;
  score: number;
}

/**
 * Tìm các đoạn kiến thức liên quan tới câu hỏi của user.
 */
export async function searchKnowledge(
  query: string,
  topK = 4,
): Promise<KbSearchHit[]> {
  const idx = await getKbIndex();
  if (idx.N === 0) return [];
  const hits = search(idx, query, { topK, threshold: 0.1 });
  return hits.map((h) => {
    const c = _kbChunkMap.get(h.id)!;
    return {
      chunkId: c.id,
      source: c.source,
      title: c.title,
      text: c.text,
      score: h.score,
    };
  });
}
