import type { Prisma } from "@prisma/client";

import { getDemoRestaurant } from "@/lib/demo-restaurant";
import { getDictionary } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

import {
  createMenuCategory,
  createMenuItem,
  toggleMenuItemStatus,
} from "./actions";

export const dynamic = "force-dynamic";

type MenuPageProps = {
  params: Promise<{
    locale: string;
  }>;
};

type MenuItemWithCategory = Prisma.MenuItemGetPayload<{
  include: {
    category: true;
  };
}>;

function formatPrice(price: MenuItemWithCategory["price"]) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(Number(price));
}

export default async function MenuPage({ params }: MenuPageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const restaurant = await getDemoRestaurant();
  const [categories, items] = await Promise.all([
    prisma.menuCategory.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id },
      include: { category: true },
      orderBy: [{ createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
          {dict.menu}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-neutral-600">
          {dict.menuDesc}
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h2 className="text-base font-semibold text-neutral-950">
              {dict.categories}
            </h2>
          </div>
          {categories.length === 0 ? (
            <div className="px-4 py-8 text-sm text-neutral-500">
              {dict.emptyCategories}
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {categories.map((category) => (
                <div
                  className="flex items-center justify-between gap-4 px-4 py-3"
                  key={category.id}
                >
                  <div>
                    <p className="font-medium text-neutral-950">
                      {category.name}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {category.isActive ? dict.active : dict.passive}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          action={createMenuCategory}
          className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
        >
          <input name="locale" type="hidden" value={locale} />
          <h2 className="text-base font-semibold text-neutral-950">
            {dict.newCategory}
          </h2>
          <label
            className="mt-4 block text-sm font-medium text-neutral-700"
            htmlFor="category-name"
          >
            {dict.categoryName}
          </label>
          <input
            className="mt-2 h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400"
            id="category-name"
            name="name"
            required
            type="text"
          />
          <button
            className="mt-4 h-10 w-full rounded-md bg-neutral-950 px-4 text-sm font-semibold text-white"
            type="submit"
          >
            {dict.addCategory}
          </button>
        </form>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
          <div className="border-b border-neutral-200 px-4 py-3">
            <h2 className="text-base font-semibold text-neutral-950">
              {dict.products}
            </h2>
          </div>

          {items.length === 0 ? (
            <div className="px-4 py-8 text-sm text-neutral-500">
              {dict.emptyItems}
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {items.map((item) => (
                <div
                  className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_120px_140px_112px] sm:items-center"
                  key={item.id}
                >
                  <div>
                    <p className="font-medium text-neutral-950">{item.name}</p>
                    <p className="mt-1 text-sm text-neutral-500">
                      {item.category?.name ?? dict.uncategorized}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-neutral-900">
                    {formatPrice(item.price)}
                  </p>
                  <span
                    className={`inline-flex w-fit rounded-md border px-2.5 py-1 text-xs font-medium ${
                      item.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-neutral-200 bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {item.isActive ? dict.active : dict.passive}
                  </span>
                  <form action={toggleMenuItemStatus}>
                    <input name="locale" type="hidden" value={locale} />
                    <input name="itemId" type="hidden" value={item.id} />
                    <input
                      name="nextIsActive"
                      type="hidden"
                      value={String(!item.isActive)}
                    />
                    <button
                      aria-label={
                        item.isActive ? dict.makePassive : dict.makeActive
                      }
                      className={`relative h-7 w-12 rounded-full border transition-colors ${
                        item.isActive
                          ? "border-emerald-600 bg-emerald-600"
                          : "border-neutral-300 bg-neutral-200"
                      }`}
                      type="submit"
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                          item.isActive ? "left-6" : "left-1"
                        }`}
                      />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          action={createMenuItem}
          className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
        >
          <input name="locale" type="hidden" value={locale} />
          <h2 className="text-base font-semibold text-neutral-950">
            {dict.newItem}
          </h2>

          <label
            className="mt-4 block text-sm font-medium text-neutral-700"
            htmlFor="item-name"
          >
            {dict.itemName}
          </label>
          <input
            className="mt-2 h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400"
            id="item-name"
            name="name"
            required
            type="text"
          />

          <label
            className="mt-4 block text-sm font-medium text-neutral-700"
            htmlFor="item-price"
          >
            {dict.price}
          </label>
          <input
            className="mt-2 h-10 w-full rounded-md border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400"
            id="item-price"
            min="0"
            name="price"
            required
            step="0.01"
            type="number"
          />

          <label
            className="mt-4 block text-sm font-medium text-neutral-700"
            htmlFor="item-category"
          >
            {dict.category}
          </label>
          <select
            className="mt-2 h-10 w-full rounded-md border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-400"
            disabled={categories.length === 0}
            id="item-category"
            name="categoryId"
            required
          >
            <option value="">{dict.chooseCategory}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label className="mt-4 flex items-center gap-2 text-sm font-medium text-neutral-700">
            <input
              className="h-4 w-4 rounded border-neutral-300"
              defaultChecked
              name="isActive"
              type="checkbox"
            />
            {dict.active}
          </label>

          <button
            className="mt-4 h-10 w-full rounded-md bg-neutral-950 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-neutral-300"
            disabled={categories.length === 0}
            type="submit"
          >
            {dict.addItem}
          </button>
        </form>
      </section>
    </div>
  );
}
