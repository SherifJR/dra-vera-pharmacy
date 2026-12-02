"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { useLocale } from "@/components/locale-provider";

export function AddToCartButton({
  productId,
  available,
}: {
  productId: number;
  available: number;
}) {
  const { t } = useLocale();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const max = Math.max(1, Math.min(50, available));

  function handleAdd() {
    if (available <= 0) return;
    addToCart(productId, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (available <= 0) {
    return (
      <a href="#order" className="btn btn-secondary w-full">
        {t("Book this product")}
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={max}
          value={quantity}
          onChange={(e) => {
            const value = Math.min(max, Math.max(1, Number(e.target.value) || 1));
            setQuantity(value);
          }}
          className="field w-24"
        />
        <button type="button" onClick={handleAdd} className="btn btn-primary flex-1">
          {t(added ? "Added to cart" : "Add to cart")}
        </button>
      </div>
      <p className="text-[0.7rem] text-ink-soft">
        {t("{count} available right now. You can order or book in cart at checkout.", { count: available })}
      </p>
    </div>
  );
}
