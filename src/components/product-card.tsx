import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ProductWithAvailability } from "@/lib/data";
import { getT } from "@/lib/i18n-server";
import { ProductImage, StockBadge } from "./product-image";

export async function ProductCard({ product }: { product: ProductWithAvailability }) {
  const t = await getT();
  const soldOut = product.available <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.35rem] border border-sand bg-white transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_18px_40px_-28px_rgba(20,38,30,0.45)]">
      <Link
        href={`/products/${product.id}`}
        className="relative block overflow-hidden bg-cream-soft"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-soft backdrop-blur">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/products/${product.id}`}
            className="text-[0.98rem] font-semibold leading-snug text-ink transition hover:text-brand"
          >
            {product.name}
          </Link>
          <StockBadge available={product.available} />
        </div>

        <p className="line-clamp-2 text-[0.83rem] leading-relaxed text-ink-soft">
          {product.description}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[1.02rem] font-bold tracking-tight text-ink">
            {formatPrice(product.price)}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/products/${product.id}`}
              className="btn btn-secondary px-3.5 py-2 text-[0.8rem]"
            >
              {t("View")}
            </Link>
            <Link
              href={`/products/${product.id}#order`}
              className={`btn px-3.5 py-2 text-[0.8rem] ${
                soldOut
                  ? "border border-accent/40 bg-accent-soft text-[#8a5a12] hover:bg-accent/20"
                  : "btn-primary"
              }`}
            >
              {t(soldOut ? "Book" : "Order")}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
