"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle, Save } from "lucide-react";
import type { SiteContent } from "@/data/siteContent";

type Props = {
  initial: SiteContent & { logoUrl?: string };
};

export default function ContentEditor({ initial }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"general" | "hero" | "contact" | "bank" | "social" | "categories" | "benefits">("general");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    const fd = new FormData(e.currentTarget);

    const payload: any = {
      companyName: fd.get("companyName") || undefined,
      tagline: fd.get("tagline") || undefined,
      slogan: fd.get("slogan") || undefined,
      hero: {
        eyebrow: fd.get("hero.eyebrow") || undefined,
        titleLine1: fd.get("hero.titleLine1") || undefined,
        titleLine2: fd.get("hero.titleLine2") || undefined,
        description: fd.get("hero.description") || undefined,
      },
      contact: {
        email: fd.get("contact.email") || undefined,
        salesEmail: fd.get("contact.salesEmail") || undefined,
        supportEmail: fd.get("contact.supportEmail") || undefined,
        phone: fd.get("contact.phone") || undefined,
        hotline: fd.get("contact.hotline") || undefined,
        address: fd.get("contact.address") || undefined,
        hours: fd.get("contact.hours") || undefined,
        taxCode: fd.get("contact.taxCode") || undefined,
      },
      bank: {
        bankName: fd.get("bank.bankName") || undefined,
        bankBranch: fd.get("bank.bankBranch") || undefined,
        accountName: fd.get("bank.accountName") || undefined,
        accountNumber: fd.get("bank.accountNumber") || undefined,
        bankBin: fd.get("bank.bankBin") || undefined,
      },
      social: {
        facebook: fd.get("social.facebook") || undefined,
        instagram: fd.get("social.instagram") || undefined,
        youtube: fd.get("social.youtube") || undefined,
        tiktok: fd.get("social.tiktok") || undefined,
        zalo: fd.get("social.zalo") || undefined,
      },
      categories: String(fd.get("categories") ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: [0, 1, 2].map((i) => ({
        icon: String(fd.get(`benefits.${i}.icon`) ?? "Sparkles"),
        title: String(fd.get(`benefits.${i}.title`) ?? ""),
        desc: String(fd.get(`benefits.${i}.desc`) ?? ""),
      })),
    };

    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Lưu thất bại");
      }
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  const TABS = [
    { id: "general", label: "Chung" },
    { id: "hero", label: "Hero trang chủ" },
    { id: "benefits", label: "Lợi ích / USP" },
    { id: "categories", label: "Danh mục" },
    { id: "contact", label: "Liên hệ" },
    { id: "bank", label: "Ngân hàng" },
    { id: "social", label: "Mạng xã hội" },
  ] as const;

  return (
    <form onSubmit={save}>
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t.id
                ? "border-brand-500 text-brand-500"
                : "border-transparent text-slate-600 hover:text-brand-500"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Panels */}
      <div className="space-y-4">
        {tab === "general" && (
          <Panel>
            <Field name="companyName" label="Tên công ty" defaultValue={initial.companyName} />
            <Field name="slogan" label="Slogan (tagline ngắn)" defaultValue={initial.slogan} placeholder="Living Well Every Day" />
            <Textarea name="tagline" label="Mô tả công ty (Footer)" rows={3} defaultValue={initial.tagline} />
          </Panel>
        )}

        {tab === "hero" && (
          <Panel>
            <Field name="hero.eyebrow" label="Eyebrow (chip nhỏ phía trên)" defaultValue={initial.hero.eyebrow} />
            <Field name="hero.titleLine1" label="Tiêu đề dòng 1" defaultValue={initial.hero.titleLine1} />
            <Field name="hero.titleLine2" label="Tiêu đề dòng 2 (highlight)" defaultValue={initial.hero.titleLine2} />
            <Textarea name="hero.description" label="Mô tả dưới tiêu đề" rows={3} defaultValue={initial.hero.description} />
          </Panel>
        )}

        {tab === "benefits" && (
          <Panel>
            <p className="text-sm text-slate-500 mb-3">3 lợi ích hiển thị trên trang chủ. Icon dùng tên lucide-react: Sparkles, ShieldCheck, Truck, Heart, Award...</p>
            {[0, 1, 2].map((i) => (
              <div key={i} className="card !p-4 mb-3">
                <h4 className="font-medium text-slate-900 mb-2">Lợi ích #{i + 1}</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field name={`benefits.${i}.icon`} label="Icon" defaultValue={initial.benefits[i]?.icon} />
                  <Field name={`benefits.${i}.title`} label="Tiêu đề" defaultValue={initial.benefits[i]?.title} />
                  <Field name={`benefits.${i}.desc`} label="Mô tả" defaultValue={initial.benefits[i]?.desc} />
                </div>
              </div>
            ))}
          </Panel>
        )}

        {tab === "categories" && (
          <Panel>
            <Textarea
              name="categories"
              label="Danh mục (mỗi dòng 1 cái)"
              rows={8}
              defaultValue={initial.categories.join("\n")}
              hint="Hiển thị trong section 'Danh mục' trang chủ."
            />
          </Panel>
        )}

        {tab === "contact" && (
          <Panel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field name="contact.email" label="Email chung" defaultValue={initial.contact.email} />
              <Field name="contact.supportEmail" label="Email hỗ trợ" defaultValue={initial.contact.supportEmail} />
              <Field name="contact.salesEmail" label="Email bán hàng" defaultValue={initial.contact.salesEmail} />
              <Field name="contact.phone" label="Hotline" defaultValue={initial.contact.phone} />
              <Field name="contact.hotline" label="Tư vấn nhanh (Zalo)" defaultValue={initial.contact.hotline} />
              <Field name="contact.taxCode" label="Mã số thuế" defaultValue={initial.contact.taxCode} />
              <Field name="contact.hours" label="Giờ làm việc" defaultValue={initial.contact.hours} />
            </div>
            <Field name="contact.address" label="Địa chỉ" defaultValue={initial.contact.address} />
          </Panel>
        )}

        {tab === "bank" && (
          <Panel>
            <p className="text-sm text-slate-500 mb-3">Thông tin tài khoản nhận chuyển khoản — hiển thị ở trang checkout & policy/payment.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field name="bank.bankName" label="Tên ngân hàng" defaultValue={initial.bank.bankName} />
              <Field name="bank.bankBranch" label="Chi nhánh" defaultValue={initial.bank.bankBranch} />
              <Field name="bank.accountName" label="Chủ tài khoản (in hoa, không dấu)" defaultValue={initial.bank.accountName} />
              <Field name="bank.accountNumber" label="Số tài khoản" defaultValue={initial.bank.accountNumber} />
              <Field name="bank.bankBin" label="BIN (VietQR)" defaultValue={initial.bank.bankBin} hint="Mã BIN 6 số dùng cho VietQR — vd 970436 cho Vietcombank" />
            </div>
          </Panel>
        )}

        {tab === "social" && (
          <Panel>
            <Field name="social.facebook" label="Facebook URL" defaultValue={initial.social.facebook} />
            <Field name="social.instagram" label="Instagram URL" defaultValue={initial.social.instagram} />
            <Field name="social.youtube" label="YouTube URL" defaultValue={initial.social.youtube} />
            <Field name="social.tiktok" label="TikTok URL" defaultValue={initial.social.tiktok} />
            <Field name="social.zalo" label="Zalo URL" defaultValue={initial.social.zalo} />
          </Panel>
        )}
      </div>

      {/* Save bar (sticky) */}
      <div className="sticky bottom-0 bg-white border-t border-slate-200 -mx-6 lg:-mx-8 px-6 lg:px-8 py-3 mt-6 flex items-center justify-between">
        <div>
          {error && (
            <div className="flex items-center gap-2 text-sm text-rose-700">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}
          {saved && (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="w-4 h-4" /> Đã lưu
            </div>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn-primary px-6 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Lưu thay đổi
        </button>
      </div>
    </form>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="card space-y-3">{children}</div>;
}
function Field({
  name,
  label,
  defaultValue,
  placeholder,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input name={name} defaultValue={defaultValue} placeholder={placeholder} className="input mt-1" />
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}
function Textarea({
  name,
  label,
  rows = 3,
  defaultValue,
  hint,
}: {
  name: string;
  label: string;
  rows?: number;
  defaultValue?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea name={name} rows={rows} defaultValue={defaultValue} className="input mt-1" />
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}
