"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { getDictionary } from "@/i18n/getDictionary"

export default function Pagination({
  currentPage,
  totalPages,
  dict,
}: {
  currentPage: number
  totalPages: number
  dict: ReturnType<typeof getDictionary>
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  function goTo(page: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (page <= 1) params.delete("page")
    else params.set("page", String(page))
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button
        onClick={() => goTo(currentPage - 1)}
        disabled={currentPage <= 1}
        className="flex items-center gap-1 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={16} className="rtl:rotate-180" />
        {dict.filters.previous}
      </button>
      <span className="text-sm text-foreground/60">
        {dict.filters.pageOf.replace("{current}", String(currentPage)).replace("{total}", String(totalPages))}
      </span>
      <button
        onClick={() => goTo(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="flex items-center gap-1 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
      >
        {dict.filters.next}
        <ChevronRight size={16} className="rtl:rotate-180" />
      </button>
    </div>
  )
}
