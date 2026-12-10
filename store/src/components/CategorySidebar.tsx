"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useState } from "react"
import { ChevronDown, LayoutGrid } from "lucide-react"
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

// Always-visible category rail. On phones it is a narrow column beside the
// products (icon above a short label); from `sm` up it widens into the full
// sidebar. No drawer/toggle — the list is on screen at all times.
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
  }

  const rowBase =
    "flex w-full items-center rounded-lg text-start transition-colors"

  return (
    <aside className="w-[92px] shrink-0 sm:w-60">
      <div className="rounded-2xl border border-black/5 bg-white p-1.5 sm:p-2 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
        <nav className="flex flex-col gap-1">
          <button
            onClick={() => go("")}
            className={`${rowBase} flex-col justify-center gap-1 px-1 py-2 text-center text-[11px] font-semibold leading-tight sm:flex-row sm:justify-start sm:gap-2 sm:px-3 sm:text-start sm:text-sm ${
              active === "" ? "bg-brand text-white" : "hover:bg-brand-tint/50"
            }`}
          >
            <LayoutGrid size={18} />
            <span>{dict.filters.allCategories}</span>
          </button>

          {categories.map((c) => {
            const isOpen = open[c.id] ?? false
            const parentActive = active === c.slug
            return (
              <div key={c.id}>
                <div
                  className={`${rowBase} justify-between ${
                    parentActive ? "bg-brand text-white" : "hover:bg-brand-tint/50"
                  }`}
                >
                  <button
                    onClick={() => {
                      go(c.slug)
                      if (c.children.length > 0) setOpen((o) => ({ ...o, [c.id]: true }))
                    }}
                    className="flex flex-1 flex-col items-center gap-1 px-1 py-2 text-center text-[11px] font-semibold leading-tight sm:flex-row sm:gap-2 sm:px-3 sm:text-start sm:text-sm"
                  >
                    <span aria-hidden className="text-xl leading-none sm:text-base">
                      {CAT_ICON[c.slug] ?? "🐾"}
                    </span>
                    <span>{label(c)}</span>
                  </button>
                  {c.children.length > 0 && (
                    <button
                      onClick={() => setOpen((o) => ({ ...o, [c.id]: !isOpen }))}
                      aria-label={label(c)}
                      className="me-1 hidden shrink-0 rounded p-1 hover:bg-black/5 sm:block"
                    >
                      <ChevronDown
                        size={15}
                        className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>

                {isOpen && c.children.length > 0 && (
                  <div className="mb-1 mt-0.5 flex flex-col gap-0.5 sm:ms-3 sm:border-s sm:border-black/10 sm:ps-2">
                    {c.children.map((ch) => (
                      <button
                        key={ch.id}
                        onClick={() => go(ch.slug)}
                        className={`rounded-lg px-1.5 py-1.5 text-start text-[11px] leading-tight transition-colors sm:px-3 sm:text-sm ${
                          active === ch.slug
                            ? "bg-brand-tint font-semibold text-brand-dark"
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
      </div>
    </aside>
  )
}
