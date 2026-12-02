import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getAdminSession } from "@/lib/adminAuth"

export async function GET() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const [items, unreadCount] = await Promise.all([
    prisma.adminNotification.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.adminNotification.count({ where: { isRead: false } }),
  ])

  return NextResponse.json({ items, unreadCount })
}

export async function PATCH() {
  const session = await getAdminSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await prisma.adminNotification.updateMany({ where: { isRead: false }, data: { isRead: true } })
  return NextResponse.json({ ok: true })
}
