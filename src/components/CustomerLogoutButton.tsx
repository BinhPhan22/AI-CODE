"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function CustomerLogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/account/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-600 hover:bg-rose-50 mt-3"
    >
      <LogOut className="w-4 h-4" />
      Đăng xuất
    </button>
  );
}
