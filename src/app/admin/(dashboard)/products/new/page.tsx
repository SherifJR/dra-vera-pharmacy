import Link from "next/link";
import { ProductForm } from "@/components/product-form";
import { listCategories } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  const categories = await listCategories();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-ink-soft hover:text-brand"
        >
          ← Back to products
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Add a product
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Add a new bottle, soap or wellness item to the shop.
        </p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
