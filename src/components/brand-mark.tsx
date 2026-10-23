import Image from "next/image";
import { store } from "@/lib/store";

export function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <Image
      src="/brand/logo.png"
      alt={`${store.name} logo`}
      width={128}
      height={125}
      priority
      className={`shrink-0 rounded-full object-cover ring-1 ring-black/10 ${className}`}
    />
  );
}
