import { prisma } from "./prisma"
import { AdminNotificationType } from "@prisma/client"

export async function createAdminNotification(args: {
  type: AdminNotificationType
  title: string
  message: string
  referenceId?: string
  referenceType?: "APPOINTMENT" | "ORDER"
}) {
  return prisma.adminNotification.create({
    data: {
      type: args.type,
      title: args.title,
      message: args.message,
      referenceId: args.referenceId,
      referenceType: args.referenceType,
    },
  })
}
