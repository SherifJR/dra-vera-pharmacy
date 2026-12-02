"use client";

import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/store";
import { useLocale } from "@/components/locale-provider";

export function WhatsAppFloat() {
  const pathname = usePathname();
  const { t } = useLocale();

  if (pathname.startsWith("/admin")) return null;

  return (
    <a
      href={whatsappLink(t("Hello! I would like to chat with you."))}
      target="_blank"
      rel="noreferrer"
      aria-label={t("Chat with us on WhatsApp")}
      title={t("Chat with us on WhatsApp")}
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe5b] focus:outline-none focus:ring-4 focus:ring-[#25D366]/30"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 fill-current">
        <path d="M16.004 3C8.832 3 3 8.832 3 16.004c0 2.293.6 4.53 1.741 6.503L3 29l6.657-1.717a12.94 12.94 0 0 0 6.347 1.647h.005C23.176 28.93 29 23.1 29 15.99 29 8.82 23.176 3 16.004 3Zm0 23.68h-.004a10.75 10.75 0 0 1-5.477-1.5l-.393-.233-4.05 1.044 1.08-3.946-.256-.406a10.73 10.73 0 0 1-1.647-5.735c0-5.933 4.83-10.762 10.77-10.762 2.874 0 5.575 1.121 7.606 3.153a10.68 10.68 0 0 1 3.15 7.615c0 5.935-4.83 10.77-10.779 10.77Zm5.903-8.06c-.323-.162-1.914-.945-2.21-1.053-.296-.108-.512-.162-.728.162-.216.323-.836 1.053-1.025 1.269-.189.216-.377.243-.7.081-.323-.162-1.366-.504-2.6-1.605-.961-.858-1.61-1.917-1.798-2.24-.189-.323-.02-.498.142-.659.145-.145.323-.377.485-.566.162-.189.216-.323.323-.539.108-.216.054-.405-.027-.566-.081-.162-.728-1.753-.997-2.4-.263-.63-.53-.544-.728-.554l-.62-.011c-.216 0-.566.081-.863.405-.296.323-1.13 1.105-1.13 2.696 0 1.59 1.157 3.127 1.319 3.343.162.216 2.276 3.476 5.514 4.874.771.333 1.372.531 1.841.68.774.246 1.478.211 2.035.128.621-.092 1.914-.782 2.183-1.537.27-.755.27-1.402.189-1.537-.081-.135-.296-.216-.62-.378Z" />
      </svg>
    </a>
  );
}
