/**
 * Settings store — overlay tuỳ chỉnh từ Admin lên trên siteContent defaults.
 *
 * - Defaults: src/data/siteContent.ts (commit vào code)
 * - Overrides: data/settings.json (admin sửa qua /admin/content & /admin/settings)
 *
 * Khi DB sẵn sàng: thay readFile/writeFile bằng prisma model `SiteSettings`.
 */

import { promises as fs } from "fs";
import path from "path";
import { siteContent as defaults, type SiteContent } from "@/data/siteContent";

const SETTINGS_FILE = path.join(process.cwd(), "data", "settings.json");

export interface OverridableSettings {
  logoUrl?: string;          // /uploads/logo.png hoặc URL CDN
  brandColors?: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    accent: string;
  };
  companyName?: string;
  tagline?: string;
  slogan?: string;
  contact?: Partial<SiteContent["contact"]>;
  social?: Partial<SiteContent["social"]>;
  hero?: Partial<SiteContent["hero"]>;
  benefits?: SiteContent["benefits"];
  categories?: string[];
  bank?: Partial<SiteContent["bank"]>;
  seo?: Partial<SiteContent["seo"]>;
}

/** Read raw override JSON. */
async function readOverrides(): Promise<OverridableSettings> {
  try {
    const raw = await fs.readFile(SETTINGS_FILE, "utf8");
    return JSON.parse(raw) as OverridableSettings;
  } catch {
    return {};
  }
}

async function writeOverrides(overrides: OverridableSettings) {
  await fs.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(overrides, null, 2), "utf8");
}

/** Trả về settings đã merge (defaults + overrides). */
export async function getSettings(): Promise<SiteContent & { logoUrl?: string; brandColors?: OverridableSettings["brandColors"] }> {
  const ov = await readOverrides();
  return {
    ...defaults,
    ...(ov.companyName ? { companyName: ov.companyName } : {}),
    ...(ov.tagline ? { tagline: ov.tagline } : {}),
    ...(ov.slogan ? { slogan: ov.slogan } : {}),
    contact: { ...defaults.contact, ...(ov.contact ?? {}) },
    social: { ...defaults.social, ...(ov.social ?? {}) },
    hero: { ...defaults.hero, ...(ov.hero ?? {}) },
    benefits: ov.benefits ?? defaults.benefits,
    categories: ov.categories ?? defaults.categories,
    bank: { ...defaults.bank, ...(ov.bank ?? {}) },
    seo: { ...defaults.seo, ...(ov.seo ?? {}) },
    logoUrl: ov.logoUrl,
    brandColors: ov.brandColors,
  } as SiteContent & { logoUrl?: string; brandColors?: OverridableSettings["brandColors"] };
}

/** Lưu một phần settings. Chỉ merge, không xoá field cũ trừ khi explicitly = null. */
export async function updateSettings(patch: Partial<OverridableSettings>): Promise<void> {
  const current = await readOverrides();
  const next: OverridableSettings = {
    ...current,
    ...patch,
    contact: { ...(current.contact ?? {}), ...(patch.contact ?? {}) },
    social: { ...(current.social ?? {}), ...(patch.social ?? {}) },
    hero: { ...(current.hero ?? {}), ...(patch.hero ?? {}) },
    bank: { ...(current.bank ?? {}), ...(patch.bank ?? {}) },
    seo: { ...(current.seo ?? {}), ...(patch.seo ?? {}) },
  };
  await writeOverrides(next);
}

/** Đặt logo URL. */
export async function setLogoUrl(url: string | null): Promise<void> {
  const current = await readOverrides();
  if (url === null) delete current.logoUrl;
  else current.logoUrl = url;
  await writeOverrides(current);
}
