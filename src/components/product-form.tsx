"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  saveProductAction,
  type ProductFormState,
} from "@/app/actions/products";
import { ProductImage } from "@/components/product-image";
import { useLocale } from "@/components/locale-provider";
import type { ProductWithAvailability } from "@/lib/data";

const initialState: ProductFormState = {};

export function ProductForm({
  product,
  categories,
}: {
  product?: ProductWithAvailability;
  categories: string[];
}) {
  const { t } = useLocale();
  const [state, formAction, pending] = useActionState(
    saveProductAction,
    initialState,
  );

  const initialCategory = product?.category ?? "";
  const hasKnownCategory = categories.includes(initialCategory);
  const [category, setCategory] = useState(
    hasKnownCategory
      ? initialCategory
      : initialCategory
        ? "__other"
        : categories[0] ?? "__other",
  );
  const [customCategory, setCustomCategory] = useState(
    hasKnownCategory ? "" : initialCategory,
  );
  const resolvedCategory = category === "__other" ? customCategory : category;

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input
        type="hidden"
        name="currentImage"
        value={product?.image ?? ""}
      />

      <div className="space-y-5">
        <section className="card p-5 sm:p-6">
          <h2 className="font-semibold text-ink">{t("Product details")}</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="name" className="label">
                {t("Name")}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxLength={120}
                defaultValue={product?.name ?? ""}
                className="field"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="label">
                  {t("Category")}
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="field"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  <option value="__other">{t("Other / new category…")}</option>
                </select>
                <input type="hidden" name="category" value={resolvedCategory} />
                {category === "__other" && (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(event) => setCustomCategory(event.target.value)}
                    maxLength={60}
                    required
                    aria-label={t("New category name")}
                    className="field mt-2"
                  />
                )}
              </div>
              <div>
                <label htmlFor="price" className="label">
                  {t("Price")}
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  defaultValue={product?.price ?? ""}
                  className="field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="label">
                {t("Description")}
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                maxLength={2000}
                defaultValue={product?.description ?? ""}
                className="field resize-y"
              />
            </div>

            <div>
              <label htmlFor="stock" className="label">
                {t("Stock quantity")}
              </label>
              <input
                id="stock"
                name="stock"
                type="number"
                min={0}
                step={1}
                required
                defaultValue={product?.stock ?? 0}
                className="field"
              />
              <p className="mt-1.5 text-[0.7rem] text-ink-soft">
                {t("Available count is calculated automatically by subtracting pending orders. Bookings do not reduce stock until completed.")}
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand bg-cream-soft px-3.5 py-3">
              <input
                type="checkbox"
                name="active"
                defaultChecked={product ? product.active : true}
                className="h-4 w-4 accent-[#176b53]"
              />
              <span className="text-sm">
                <span className="font-semibold text-ink">
                  {t("Show in the shop")}
                </span>
                <span className="block text-[0.7rem] text-ink-soft">
                  {t("Uncheck to hide without deleting.")}
                </span>
              </span>
            </label>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-semibold text-ink">{t("Product image")}</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="imageFile" className="label">
                {t("Upload an image")}
              </label>
              <input
                id="imageFile"
                name="imageFile"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="field file:mr-3 file:rounded-full file:border-0 file:bg-brand-soft file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand"
              />
              <p className="mt-1.5 text-[0.7rem] text-ink-soft">
                {t("JPG, PNG, WEBP, GIF or AVIF. Maximum 4 MB.")}
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs text-ink-soft">
              <span className="h-px flex-1 bg-sand" />
              {t("or")}
              <span className="h-px flex-1 bg-sand" />
            </div>

            <div>
              <label htmlFor="imageUrl" className="label">
                {t("Paste an image URL")}
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                maxLength={500}
                className="field"
              />
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="card p-5">
          <h2 className="font-semibold text-ink">{t("Preview")}</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-sand bg-cream-soft">
            <ProductImage
              src={product?.image ?? ""}
              alt={product?.name ?? t("Product preview")}
              className="aspect-[4/3] w-full"
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            {t("Upload a new image or paste a URL to replace the current one. Leave both empty to keep it.")}
          </p>
        </section>

        {state.error && (
          <p className="rounded-xl border border-[#e7c4c1] bg-[#fbeeed] px-3.5 py-2.5 text-sm text-[#a33b33]">
            {state.error}
          </p>
        )}

        <section className="card p-5">
          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t(
              pending
                ? "Saving…"
                : product
                  ? "Save changes"
                  : "Add product",
            )}
          </button>
          <Link
            href="/admin/products"
            className="btn btn-secondary mt-2 w-full py-3"
          >
            {t("Cancel")}
          </Link>
        </section>
      </div>
    </form>
  );
}
