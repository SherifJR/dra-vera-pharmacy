import Link from "next/link";
import { ProductForm } from "@/components/product-form";
import { listCategories } from "@/lib/data";
import { getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Add product") };
}

export default async function NewProductPage() {
  const t = await getT();
  const categories = await listCategories();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-ink-soft hover:text-brand"
        >
          {t("← Back to products")}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t("Add a product")}
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          {t("Add a new bottle, soap or wellness item to the shop.")}
        </p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
