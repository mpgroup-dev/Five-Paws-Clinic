import { redirect } from "next/navigation"
import Link from "next/link"
import { getAdminSession } from "@/lib/adminAuth"
import AdminLogoutButton from "@/components/admin/AdminLogoutButton"
import NotificationBell from "@/components/admin/NotificationBell"
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Tag,
  Settings,
  CalendarDays,
  Stethoscope,
  UserRound,
  Users,
  Clock,
} from "lucide-react"

const CLINIC_NAV = [
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/services", label: "Services", icon: Stethoscope },
  { href: "/admin/doctors", label: "Doctors", icon: UserRound },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/working-hours", label: "Working Hours", icon: Clock },
]

const STORE_NAV = [
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
]

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 shrink-0 border-e border-black/5 bg-white p-4">
        <div className="mb-6 px-2 text-lg font-bold text-brand-dark">Five Paws Admin</div>

        <Link
          href="/admin"
          className="mb-4 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-brand-tint hover:text-brand-dark"
        >
          <LayoutDashboard size={17} /> Dashboard
        </Link>

        <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-foreground/40">Clinic</p>
        <nav className="space-y-1">
          {CLINIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-brand-tint hover:text-brand-dark"
            >
              <item.icon size={17} /> {item.label}
            </Link>
          ))}
        </nav>

        <p className="mt-4 px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-foreground/40">Store</p>
        <nav className="space-y-1">
          {STORE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-brand-tint hover:text-brand-dark"
            >
              <item.icon size={17} /> {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/admin/settings"
          className="mt-4 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-brand-tint hover:text-brand-dark"
        >
          <Settings size={17} /> Settings
        </Link>

        <div className="mt-8 border-t border-black/5 pt-4">
          <p className="px-3 text-xs text-foreground/50">{session.email}</p>
          <AdminLogoutButton />
        </div>
      </aside>
      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-14 items-center justify-end border-b border-black/5 bg-white px-6">
          <NotificationBell />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
