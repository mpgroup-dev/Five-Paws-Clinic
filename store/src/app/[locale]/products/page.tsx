import { getDictionary, isValidLocale } from "@/i18n/getDictionary"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import ProductCard from "@/components/ProductCard"
import ProductTopBar from "@/components/ProductTopBar"
import CategorySidebar from "@/components/CategorySidebar"
import Pagination from "@/components/Pagination"

const PAGE_SIZE = 24

type SearchParams = {
  q?: string
  category?: string
  sort?: string
  page?: string
}

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<SearchParams>
}) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const sp = await searchParams

  const where: Prisma.ProductWhereInput = { status: "ACTIVE" }

  if (sp.q) {
    where.OR = [
      { nameEn: { contains: sp.q, mode: "insensitive" } },
      { nameAr: { contains: sp.q, mode: "insensitive" } },
      { brand: { name: { contains: sp.q, mode: "insensitive" } } },
    ]
  }
  if (sp.category) {
    where.category = { OR: [{ slug: sp.category }, { parent: { slug: sp.category } }] }
  }

  const [allMatching, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { variants: true, images: true, brand: true, category: true },
    }),
    prisma.category.findMany({ where: { parentId: null }, include: { children: true }, orderBy: { sortOrder: "asc" } }),
  ])

  // Sorting happens in JS since "price" needs each product's minimum variant
  // price, which isn't a plain column — simplest to get right at this scale.
  let sorted = [...allMatching]
  if (sp.sort === "price-asc" || sp.sort === "price-desc") {
    const withMin = sorted.map((p) => ({ p, min: Math.min(...p.variants.map((v) => Number(v.priceSar))) }))
    withMin.sort((a, b) => (sp.sort === "price-asc" ? a.min - b.min : b.min - a.min))
    sorted = withMin.map((x) => x.p)
  } else if (sp.sort === "alphabetical") {
    sorted.sort((a, b) => a.nameEn.localeCompare(b.nameEn))
  } else if (sp.sort === "best-selling") {
    sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller))
  } else {
    sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(Math.max(1, Number(sp.page) || 1), totalPages)
  const pageItems = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">{dict.nav.shop}</h1>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <CategorySidebar locale={locale} dict={dict} categories={categories} />

        <div className="min-w-0 flex-1">
          <ProductTopBar locale={locale} dict={dict} searchParams={sp} />

          <p className="mb-4 mt-4 text-sm text-foreground/60">
            {dict.filters.resultsCount.replace("{count}", String(sorted.length))}
          </p>

          {pageItems.length === 0 ? (
            <p className="rounded-xl border border-dashed border-black/10 p-10 text-center text-foreground/60">
              {dict.filters.noResults}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {pageItems.map((p) => (
                  <ProductCard key={p.id} product={p} locale={locale as "en" | "ar"} dict={dict} />
                ))}
              </div>
              <Pagination currentPage={currentPage} totalPages={totalPages} dict={dict} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
