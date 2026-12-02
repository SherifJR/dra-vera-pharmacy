"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";

const items = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: (
      <path
        d="M4 13h7V4H4v9Zm0 7h7v-4H4v4Zm9 0h7v-9h-7v9Zm0-16v4h7V4h-7Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: (
      <path
        d="M4 6h16M4 12h16M4 18h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    ),
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: (
      <path
        d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Zm8 4.5 8-4.5M12 13v7M12 13 4 8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/admin/orders",
    label: "Orders & bookings",
    icon: (
      <path
        d="M7 4h10a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1Zm2 5h6M9 13h6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: (
      <circle
        cx="12"
        cy="9"
        r="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    ),
  },
  {
    href: "/admin/sales",
    label: "Successful sales",
    icon: (
      <path
        d="M9 12l2 2 4-4M7 20h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

export function AdminNav({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const { t } = useLocale();

  return (
    <nav
      className={
        mobile
          ? "flex gap-2 overflow-x-auto pb-1"
          : "mt-8 flex flex-col gap-1"
      }
    >
      {items.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              mobile ? "shrink-0 whitespace-nowrap" : ""
            } ${
              active
                ? "bg-brand text-white shadow-sm"
                : "text-ink-soft hover:bg-white hover:text-ink"
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              {item.icon}
            </svg>
            {t(item.label)}
          </Link>
        );
      })}
    </nav>
  );
}
