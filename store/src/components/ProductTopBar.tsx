"use client"

import { useRouter, usePathname } from "next/navigation"
import { useState } from "react"
import { Search } from "lucide-react"
import type { Locale } from "@/i18n/dictionaries"
import { getDictionary } from "@/i18n/getDictionary"

type Category = { id: string; slug: string; nameEn: string; nameAr: string; children: { id: string; slug: string; nameEn: string; nameAr: string }[] }

export default function ProductTopBar({
  locale,
  dict,
  categories,
  searchParams,
}: {
  locale: Locale
  dict: ReturnType<typeof getDictionary>
  categories: Category[]
  searchParams: Record<string, string | undefined>
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [q, setQ] = useState(searchParams.q ?? "")

  function apply(next: Record<string, string>) {
    const params = new URLSearchParams()
    if (q) params.set("q", q)
    if (searchParams.category) params.set("category", searchParams.category)
    if (searchParams.sort) params.set("sort", searchParams.sort)
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v)
      else params.delete(k)
    })
    // any change resets pagination back to page 1
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply({ q })
        }}
        className="flex flex-1 items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5"
      >
        <Search size={17} className="text-brand" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={dict.nav.search}
          className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/50"
        />
      </form>

      <select
        value={searchParams.category ?? ""}
        onChange={(e) => apply({ category: e.target.value })}
        className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm"
      >
        <option value="">{dict.filters.allCategories}</option>
        {categories.map((c) => (
          <optgroup key={c.id} label={locale === "ar" ? c.nameAr : c.nameEn}>
            <option value={c.slug}>{locale === "ar" ? c.nameAr : c.nameEn}</option>
            {c.children.map((s) => (
              <option key={s.id} value={s.slug}>
                {locale === "ar" ? s.nameAr : s.nameEn}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <select
        value={searchParams.sort ?? ""}
        onChange={(e) => apply({ sort: e.target.value })}
        className="rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm"
      >
        <option value="">{dict.filters.sortBy}</option>
        <option value="price-asc">{dict.filters.sortPriceLowHigh}</option>
        <option value="price-desc">{dict.filters.sortPriceHighLow}</option>
        <option value="best-selling">{dict.filters.sortBestSelling}</option>
        <option value="alphabetical">{dict.filters.sortAlphabetical}</option>
      </select>
    </div>
  )
}
