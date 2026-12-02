"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { checkoutAction, type CheckoutState } from "@/app/actions/orders";
import { clearCart, readCart, updateCartItem, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "./product-image";
import { useLocale } from "@/components/locale-provider";

type ProductInfo = {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  available: number;
  active: boolean;
};

const initialState: CheckoutState = { status: "idle" };

export function CartView() {
  const { t } = useLocale();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<ProductInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<CheckoutState>(initialState);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      const items = readCart();
      if (!active) return;
      setCart(items);
      if (items.length === 0) {
        setLoading(false);
        return;
      }
      fetch("/api/cart/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: items.map((item) => item.productId) }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (active) setProducts(data.products || []);
        })
        .catch(() => {
          if (active) setProducts([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, []);

  const merged = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return { item, product };
    })
    .filter((row) => row.product) as {
    item: CartItem;
    product: ProductInfo;
  }[];

  const total = merged.reduce(
    (sum, row) => sum + row.product.price * row.item.quantity,
    0,
  );

  function changeQuantity(productId: number, quantity: number) {
    updateCartItem(productId, quantity);
    setCart(readCart());
  }

  async function submit() {
    setPending(true);
    const formData = new FormData();
    formData.set(
      "items",
      JSON.stringify(
        merged.map((row) => ({
          productId: row.item.productId,
          quantity: row.item.quantity,
        })),
      ),
    );
    formData.set("name", name);
    formData.set("phone", phone);
    formData.set("notes", notes);
    const response = await checkoutAction(result, formData);
    setResult(response);
    setPending(false);
    if (response.status === "success") {
      clearCart();
      setCart([]);
    }
  }

  if (loading) {
    return <p className="text-sm text-ink-soft">{t("Loading cart…")}</p>;
  }

  if (result.status === "success") {
    return (
      <div className="card p-6">
        <h1 className="text-2xl font-bold text-ink">{t("Request sent")}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {t("Your order/booking request was sent. We will contact you by phone to confirm.")}
        </p>
        <div className="mt-4 space-y-2 text-sm text-ink">
          {result.results.map((item) => (
            <p key={item.productId}>
              {item.productName}: {t("{count} ordered", { count: item.ordered })}
              {item.booked > 0
                ? `, ${t("{count} booked", { count: item.booked })}`
                : ""}
            </p>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/account" className="btn btn-primary">
            {t("My account")}
          </Link>
          <Link href="/" className="btn btn-secondary">
            {t("Continue shopping")}
          </Link>
        </div>
      </div>
    );
  }

  if (merged.length === 0) {
    return (
      <div className="card p-10 text-center">
        <h1 className="text-xl font-bold text-ink">{t("Your cart is empty")}</h1>
        <p className="mt-2 text-sm text-ink-soft">
          {t("Add products to start your order.")}
        </p>
        <Link href="/" className="btn btn-primary mt-5">
          {t("Browse shop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-3">
        {merged.map((row) => (
          <div
            key={row.item.productId}
            className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
          >
            <ProductImage
              src={row.product.image}
              alt={row.product.name}
              className="h-24 w-24 rounded-2xl"
            />
            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${row.product.id}`}
                className="font-semibold text-ink hover:text-brand"
              >
                {row.product.name}
              </Link>
              <p className="text-xs text-ink-soft">{row.product.category}</p>
              <p className="mt-1 text-sm font-semibold text-brand">
                {formatPrice(row.product.price)}
              </p>
              {row.product.available <= 0 ? (
                <p className="mt-1 text-xs text-accent">
                  {t("Will be booked (out of stock)")}
                </p>
              ) : (
                <p className="mt-1 text-xs text-ink-soft">
                  {t("{count} available", { count: row.product.available })}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={50}
                value={row.item.quantity}
                onChange={(e) =>
                  changeQuantity(row.item.productId, Number(e.target.value) || 1)
                }
                className="field w-20"
              />
              <button
                type="button"
                onClick={() => changeQuantity(row.item.productId, 0)}
                className="btn btn-secondary"
              >
                {t("Remove")}
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="card h-fit p-5">
        <h2 className="text-lg font-bold text-ink">{t("Checkout details")}</h2>
        <p className="mt-1 text-xs text-ink-soft">
          {t("You must be signed in to place an order/booking.")}
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label">{t("Full name")}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label className="label">{t("Phone number")}</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label className="label">{t("Notes (optional)")}</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="field"
            />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-sand pt-4">
          <span className="text-sm text-ink-soft">{t("Total (max price)")}</span>
          <span className="text-lg font-bold text-ink">{formatPrice(total)}</span>
        </div>
        {result.status === "error" && (
          <p className="mt-3 rounded-xl bg-[#fbeeed] px-3 py-2 text-sm text-[#a33b33]">
            {result.error}
          </p>
        )}
        {result.status === "error" && result.requiresSignIn && (
          <Link href="/account/login?next=/cart" className="btn btn-primary mt-3 w-full">
            {t("Sign in")}
          </Link>
        )}
        {!(result.status === "error" && result.requiresSignIn) && (
          <button
            type="button"
            disabled={pending}
            onClick={submit}
            className="btn btn-primary mt-4 w-full"
          >
            {t(pending ? "Sending…" : "Send request")}
          </button>
        )}
        <p className="mt-2 text-[0.7rem] text-ink-soft">
          {t("Orders for available items, bookings for out of stock. We contact you by phone.")}
        </p>
      </div>
    </div>
  );
}
