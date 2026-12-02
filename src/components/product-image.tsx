"use client";

/* eslint-disable @next/next/no-img-element */
import { stockLabel } from "@/lib/format";
import { useLocale } from "@/components/locale-provider";

export function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={`grid place-items-center bg-gradient-to-br from-brand-soft to-sand ${className}`}
        aria-label={alt}
        role="img"
      >
        <svg
          width="46"
          height="46"
          viewBox="0 0 24 24"
          fill="none"
          className="text-brand/50"
          aria-hidden="true"
        >
          <path
            d="M9 3h6M10 3v4.2a3 3 0 0 1-.6 1.8l-.8 1.1a3 3 0 0 0-.6 1.8V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-7.1a3 3 0 0 0-.6-1.8l-.8-1.1a3 3 0 0 1-.6-1.8V3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}

export function StockBadge({
  available,
  withCount = false,
}: {
  available: number;
  withCount?: boolean;
}) {
  const { t } = useLocale();
  const { label, tone } = stockLabel(available, t);
  const tones = {
    green: "bg-[#e4f2e9] text-[#1c6b4a]",
    amber: "bg-accent-soft text-[#8a5a12]",
    red: "bg-[#fbe7e4] text-[#a33b33]",
  } as const;
  const dots = {
    green: "bg-[#2e9d6a]",
    amber: "bg-accent",
    red: "bg-[#c8554b]",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${tones[tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[tone]}`} />
      {withCount && available > 5 ? t("{count} in stock", { count: available }) : label}
    </span>
  );
}
