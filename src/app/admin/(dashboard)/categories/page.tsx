import { ensureDb } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Categories") };
}

async function addCategory(formData: FormData) {
  "use server";
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name || name.length > 60) return;
  const pool = await ensureDb();
  await pool.query("INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING", [name]);
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/");
}

async function deleteCategory(formData: FormData) {
  "use server";
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const pool = await ensureDb();
  await pool.query("DELETE FROM categories WHERE name = $1", [name]);
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
}

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const t = await getT();
  const pool = await ensureDb();
  const { rows } = await pool.query<{ id: number; name: string; count: number }>(
    `SELECT c.id, c.name, COUNT(p.id)::int AS count
     FROM categories c
     LEFT JOIN products p ON p.category = c.name
     GROUP BY c.id ORDER BY c.name ASC`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t("Categories")}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {t("Create categories and assign products to them.")}
        </p>
      </div>
      <div className="card p-5">
        <form action={addCategory} className="flex flex-wrap gap-2">
          <input name="name" className="field sm:w-72" required />
          <button className="btn btn-primary">{t("Add category")}</button>
        </form>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="border-b border-sand bg-cream-soft">
            <tr>
              <th className="px-5 py-3">{t("Category")}</th>
              <th className="px-5 py-3">{t("Products")}</th>
              <th className="px-5 py-3 text-right">{t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/70">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="px-5 py-3 font-medium text-ink">{row.name}</td>
                <td className="px-5 py-3 text-ink-soft">{row.count}</td>
                <td className="px-5 py-3 text-right">
                  <form action={deleteCategory}>
                    <input type="hidden" name="name" value={row.name} />
                    <button className="text-xs font-semibold text-[#a33b33]">{t("Remove")}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
