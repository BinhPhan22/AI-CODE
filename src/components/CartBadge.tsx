"use client";

import { useCart } from "@/store/cart";
import { useEffect, useState } from "react";

export default function CartBadge() {
  const totalItems = useCart((s) => s.totalItems());
  // Tránh hydration mismatch — chỉ render sau khi mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const display = mounted ? totalItems : 0;

  return (
    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] flex items-center justify-center font-medium">
      {display}
    </span>
  );
}
