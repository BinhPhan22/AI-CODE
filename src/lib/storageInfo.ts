/**
 * Thông tin dung lượng các file dữ liệu (cho admin xem).
 */

import { promises as fs } from "fs";
import path from "path";

export interface StorageFileInfo {
  path: string;
  label: string;
  description: string;
  exists: boolean;
  bytes: number;
  recordCount: number | null;
  lastModified: string | null;
}

const DATA_DIR = path.join(process.cwd(), "data");

const FILES: Array<Omit<StorageFileInfo, "exists" | "bytes" | "recordCount" | "lastModified">> = [
  {
    path: "data/products.json",
    label: "Sản phẩm",
    description: "Catalog đang bán — sửa qua /admin/products",
  },
  {
    path: "data/orders.json",
    label: "Đơn hàng",
    description: "Tất cả đơn của khách hàng — xem tại /admin/orders",
  },
  {
    path: "data/admin-users.json",
    label: "Tài khoản admin",
    description: "User đăng nhập panel — quản lý tại /admin/users",
  },
  {
    path: "data/knowledge.json",
    label: "Kho kiến thức AI",
    description: "Chunks từ tài liệu PDF/DOCX/XLSX upload — /admin/knowledge",
  },
  {
    path: "data/settings.json",
    label: "Cài đặt website",
    description: "Nội dung admin sửa qua /admin/content (overlay defaults)",
  },
  {
    path: "data/contact-messages.json",
    label: "Tin nhắn liên hệ",
    description: "Form contact người dùng gửi qua /contact",
  },
];

async function inspect(file: string): Promise<{ bytes: number; recordCount: number | null; lastModified: string | null; exists: boolean }> {
  const abs = path.join(process.cwd(), file);
  try {
    const stat = await fs.stat(abs);
    const raw = await fs.readFile(abs, "utf8");
    let recordCount: number | null = null;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) recordCount = parsed.length;
      else if (parsed && typeof parsed === "object") {
        // tìm field array đầu tiên (vd { users: [...] } hoặc { documents: [...], chunks: [...] })
        for (const v of Object.values(parsed)) {
          if (Array.isArray(v)) {
            recordCount = v.length;
            break;
          }
        }
      }
    } catch {
      // ignore
    }
    return {
      bytes: stat.size,
      recordCount,
      lastModified: stat.mtime.toISOString(),
      exists: true,
    };
  } catch {
    return { bytes: 0, recordCount: null, lastModified: null, exists: false };
  }
}

export async function getStorageInfo(): Promise<{
  dataDir: string;
  files: StorageFileInfo[];
  uploadsDir: string;
  uploadsBytes: number;
  totalBytes: number;
}> {
  const files = await Promise.all(
    FILES.map(async (f) => ({ ...f, ...(await inspect(f.path)) })),
  );

  // Uploads folder
  let uploadsBytes = 0;
  try {
    const dir = path.join(process.cwd(), "public", "uploads");
    const entries = await fs.readdir(dir);
    for (const e of entries) {
      try {
        const s = await fs.stat(path.join(dir, e));
        uploadsBytes += s.size;
      } catch {}
    }
  } catch {}

  const totalBytes = files.reduce((a, f) => a + f.bytes, 0) + uploadsBytes;
  return {
    dataDir: DATA_DIR,
    files,
    uploadsDir: path.join(process.cwd(), "public", "uploads"),
    uploadsBytes,
    totalBytes,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
