import Image from "next/image";
import { store } from "@/lib/store";
import { getT } from "@/lib/i18n-server";

export async function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  const t = await getT();
  return (
    <Image
      src="/brand/logo.png"
      alt={t("{name} logo", { name: store.name })}
      width={128}
      height={125}
      priority
      className={`shrink-0 rounded-full object-cover ring-1 ring-black/10 ${className}`}
    />
  );
}
