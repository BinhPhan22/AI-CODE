"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/utils";

interface Props {
  product: {
    slug: string;
    name: string;
    priceVnd: number;
    thumbnail: string;
  };
  quantity?: number;
  variant?: "primary" | "secondary";
  buyNow?: boolean;
  className?: string;
}

export default function AddToCartButton({
  product,
  quantity = 1,
  variant = "primary",
  buyNow = false,
  className,
}: Props) {
  const add = useCart((s) => s.add);
  const router = useRouter();
  const [done, setDone] = useState(false);

  function click() {
    add(product, quantity);
    if (buyNow) {
      router.push("/cart");
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={click}
      className={cn(
        variant === "primary" ? "btn-primary" : "btn-secondary",
        "py-3",
        className,
      )}
    >
      {done ? (
        <>
          <Check className="w-4 h-4" /> Đã thêm
        </>
      ) : buyNow ? (
        "Mua ngay"
      ) : (
        <>
          <ShoppingCart className="w-4 h-4" /> Thêm vào giỏ
        </>
      )}
    </button>
  );
}
