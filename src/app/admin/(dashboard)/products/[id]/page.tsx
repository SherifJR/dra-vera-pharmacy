import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/product-form";
import { getProduct, listCategories } from "@/lib/data";
import { getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Edit product") };
}

type EditProductProps = {
  params: Promise<{ id: string }>;
};

export default async function EditProductPage({ params }: EditProductProps) {
  const { id } = await params;
  const t = await getT();
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await getProduct(productId, true);
  if (!product) notFound();

  const categories = await listCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-ink-soft hover:text-brand"
          >
            {t("← Back to products")}
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("Edit product")}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {t("Update details, price, stock or image for {name}.", { name: product.name })}
          </p>
        </div>
        <Link
          href={`/products/${product.id}`}
          className="btn btn-secondary"
          target="_blank"
        >
          {t("View in shop ↗")}
        </Link>
      </div>

      <ProductForm product={product} categories={categories} />
    </div>
  );
}
