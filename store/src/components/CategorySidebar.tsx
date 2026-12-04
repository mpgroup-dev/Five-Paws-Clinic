"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useState } from "react"
import { ChevronDown, LayoutGrid, ListFilter, X } from "lucide-react"
import type { Locale } from "@/i18n/dictionaries"
import { getDictionary } from "@/i18n/getDictionary"

type Child = { id: string; slug: string; nameEn: string; nameAr: string }
type Category = Child & { children: Child[] }

// Friendly icon per top-level category (matches the storefront reference).
const CAT_ICON: Record<string, string> = {
  cats: "🐱",
  dogs: "🐶",
  birds: "🦜",
  "fish-aquatic": "🐠",
  "healthcare-grooming": "🧴",
  "toys-accessories": "🧸",
  "cat-litter": "🐾",
}

export default function CategorySidebar({
  locale,
  dict,
  categories,
}: {
  locale: Locale
  dict: ReturnType<typeof getDictionary>
  categories: Category[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const active = searchParams.get("category") ?? ""

  // On mobile the whole list is collapsed behind a toggle; open on desktop.
  const [mobileOpen, setMobileOpen] = useState(false)
  // Which parent groups are expanded. The group containing the active slug
  // starts open so the current selection is visible.
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const c of categories) {
      if (c.slug === active || c.children.some((ch) => ch.slug === active)) initial[c.id] = true
    }
    return initial
  })

  const label = (c: Child) => (locale === "ar" ? c.nameAr : c.nameEn)

  function go(slug: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (slug) params.set("category", slug)
    else params.delete("category")
    params.delete("page") // any category change goes back to page 1
    router.push(`${pathname}?${params.toString()}`)
    setMobileOpen(false)
  }

  const rowBase =
    "flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-sm transition-colors"

  const list = (
    <nav className="flex flex-col gap-1">
      <button
        onClick={() => go("")}
        className={`${rowBase} font-semibold ${
          active === "" ? "bg-brand text-white" : "hover:bg-brand-tint/50"
        }`}
      >
        <span className="flex items-center gap-2">
          <LayoutGrid size={16} />
          {dict.filters.allCategories}
        </span>
      </button>

      {categories.map((c) => {
        const isOpen = open[c.id] ?? false
        const parentActive = active === c.slug
        return (
          <div key={c.id}>
            <div
              className={`${rowBase} font-semibold ${
                parentActive ? "bg-brand text-white" : "hover:bg-brand-tint/50"
              }`}
            >
              <button onClick={() => go(c.slug)} className="flex flex-1 items-center gap-2 text-start">
                <span aria-hidden className="text-base leading-none">{CAT_ICON[c.slug] ?? "🐾"}</span>
                {label(c)}
              </button>
              {c.children.length > 0 && (
                <button
                  onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}
                  aria-label={label(c)}
                  className="-me-1 shrink-0 rounded p-1 hover:bg-black/5"
                >
                  <ChevronDown
                    size={15}
                    className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              )}
            </div>

            {isOpen && c.children.length > 0 && (
              <div className="mb-1 ms-3 flex flex-col gap-0.5 border-s border-black/10 ps-2">
                {c.children.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => go(ch.slug)}
                    className={`rounded-lg px-3 py-1.5 text-start text-sm transition-colors ${
                      active === ch.slug
                        ? "font-semibold text-brand-dark"
                        : "text-foreground/70 hover:bg-brand-tint/40 hover:text-foreground"
                    }`}
                  >
                    {label(ch)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )

  return (
    <aside className="lg:w-60 lg:shrink-0">
      {/* Mobile: button that opens a side drawer */}
      <button
        onClick={() => setMobileOpen(true)}
        className="flex w-full items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold lg:hidden"
      >
        <span className="flex items-center gap-2">
          <ListFilter size={16} className="text-brand" />
          {dict.filters.categories}
        </span>
        <ChevronDown size={16} className="-rotate-90 rtl:rotate-90" />
      </button>

      {/* Desktop: persistent sticky sidebar */}
      <div className="hidden lg:block">
        <div className="rounded-2xl border border-black/5 bg-white p-2 lg:sticky lg:top-24">{list}</div>
      </div>

      {/* Mobile: off-canvas drawer */}
      <div className="lg:hidden">
        <div
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
            mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden
        />
        <div
          className={`fixed inset-y-0 start-0 z-50 flex w-[82%] max-w-xs flex-col bg-white shadow-xl transition-transform duration-300 ${
            mobileOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between border-b border-black/5 px-4 py-3">
            <span className="flex items-center gap-2 font-bold text-brand-dark">
              <ListFilter size={17} className="text-brand" />
              {dict.filters.categories}
            </span>
            <button
              onClick={() => setMobileOpen(false)}
              aria-label={dict.common.cancel}
              className="rounded-full p-1.5 hover:bg-black/5"
            >
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">{list}</div>
        </div>
      </div>
    </aside>
  )
}
