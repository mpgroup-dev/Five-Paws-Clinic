// Seeds the clinic's real services, prices and doctors — extracted directly
// from the client's price-list images and WhatsApp notes. No invented data.
import { PrismaClient, AnimalType } from "@prisma/client"

const prisma = new PrismaClient()

type VariantInput = { labelEn?: string; labelAr?: string; priceSar: number; isDefault?: boolean }
type ServiceInput = {
  nameEn: string
  nameAr: string
  animalType: AnimalType
  requiresDoctor: boolean
  durationMinutes?: number
  variants: VariantInput[]
}

const CATEGORIES: { key: string; nameEn: string; nameAr: string; services: ServiceInput[] }[] = [
  {
    key: "consultations",
    nameEn: "Consultations",
    nameAr: "الفحص والاستشارات",
    services: [
      {
        nameEn: "General Examination",
        nameAr: "كشف عام",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        durationMinutes: 30,
        variants: [{ priceSar: 65, isDefault: true }],
      },
      {
        nameEn: "Emergency Examination",
        nameAr: "كشف طوارئ",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        durationMinutes: 30,
        variants: [{ priceSar: 150, isDefault: true }],
      },
    ],
  },
  {
    key: "surgery",
    nameEn: "Surgery",
    nameAr: "الجراحة",
    services: [
      {
        nameEn: "Cat Neutering / Spaying",
        nameAr: "تعقيم القطط",
        animalType: AnimalType.CAT,
        requiresDoctor: true,
        durationMinutes: 90,
        variants: [
          { labelEn: "Male", labelAr: "ذكر", priceSar: 350, isDefault: true },
          { labelEn: "Female", labelAr: "أنثى", priceSar: 450 },
        ],
      },
      {
        nameEn: "Dog Neutering / Spaying",
        nameAr: "تعقيم الكلاب",
        animalType: AnimalType.DOG,
        requiresDoctor: true,
        durationMinutes: 90,
        variants: [
          { labelEn: "Male — 20kg and below", labelAr: "ذكر — 20كجم فأقل", priceSar: 500, isDefault: true },
          { labelEn: "Male — above 20kg", labelAr: "ذكر — أكثر من 20كجم", priceSar: 700 },
          { labelEn: "Female — 20kg and below", labelAr: "أنثى — 20كجم فأقل", priceSar: 600 },
          { labelEn: "Female — above 20kg", labelAr: "أنثى — أكثر من 20كجم", priceSar: 850 },
        ],
      },
    ],
  },
  {
    key: "dental",
    nameEn: "Dental Care",
    nameAr: "العناية بالأسنان",
    services: [
      {
        nameEn: "Dental Cleaning — Cat",
        nameAr: "تنظيف أسنان القطط",
        animalType: AnimalType.CAT,
        requiresDoctor: true,
        durationMinutes: 60,
        variants: [{ priceSar: 250, isDefault: true }],
      },
      {
        nameEn: "Dental Cleaning — Dog",
        nameAr: "تنظيف أسنان الكلاب",
        animalType: AnimalType.DOG,
        requiresDoctor: true,
        durationMinutes: 60,
        variants: [{ priceSar: 450, isDefault: true }],
      },
      {
        nameEn: "Dental Extraction (per tooth)",
        nameAr: "خلع سن (لكل سن)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        durationMinutes: 30,
        variants: [{ priceSar: 150, isDefault: true }],
      },
    ],
  },
  {
    key: "hospitalization",
    nameEn: "Hospitalization",
    nameAr: "التنويم",
    services: [
      {
        nameEn: "Normal Medical Admission (per day)",
        nameAr: "تنويم عادي (لليوم)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        variants: [{ priceSar: 120, isDefault: true }],
      },
      {
        nameEn: "ICU Hospitalization (per day)",
        nameAr: "عناية مركزة (لليوم)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        variants: [{ priceSar: 180, isDefault: true }],
      },
      {
        nameEn: "Isolation Admission (per day)",
        nameAr: "تنويم عزل (لليوم)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        variants: [{ priceSar: 150, isDefault: true }],
      },
    ],
  },
  {
    key: "imaging",
    nameEn: "Imaging",
    nameAr: "الأشعة",
    services: [
      {
        nameEn: "X-Ray",
        nameAr: "أشعة سينية",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        durationMinutes: 30,
        variants: [{ priceSar: 150, isDefault: true }],
      },
      {
        nameEn: "Ultrasound",
        nameAr: "سونار",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: true,
        durationMinutes: 30,
        variants: [{ priceSar: 150, isDefault: true }],
      },
    ],
  },
  {
    key: "laboratory",
    nameEn: "Laboratory",
    nameAr: "المختبر",
    services: [
      {
        nameEn: "CBC (Complete Blood Count)",
        nameAr: "تحليل CBC (صورة دم كاملة)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: false,
        variants: [{ priceSar: 225, isDefault: true }],
      },
      {
        nameEn: "Chemistry (Biochemistry Profile)",
        nameAr: "تحليل كيمياء الدم",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: false,
        variants: [{ priceSar: 250, isDefault: true }],
      },
      {
        nameEn: "CBC & Chemistry (Complete Health Screening)",
        nameAr: "فحص شامل (CBC وكيمياء)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: false,
        variants: [{ priceSar: 450, isDefault: true }],
      },
      {
        nameEn: "PCR Test",
        nameAr: "تحليل PCR",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: false,
        variants: [{ priceSar: 500, isDefault: true }],
      },
    ],
  },
  {
    key: "boarding",
    nameEn: "Pet Hotel & Boarding",
    nameAr: "فندق الحيوانات",
    services: [
      {
        nameEn: "Pet Boarding (per day)",
        nameAr: "إقامة الحيوان (لليوم)",
        animalType: AnimalType.CAT_AND_DOG,
        requiresDoctor: false,
        variants: [
          { labelEn: "Cat", labelAr: "قطة", priceSar: 65, isDefault: true },
          { labelEn: "Small Dog", labelAr: "كلب صغير", priceSar: 125 },
          { labelEn: "Big Dog", labelAr: "كلب كبير", priceSar: 145 },
        ],
      },
    ],
  },
  {
    key: "cat-grooming",
    nameEn: "Cat Grooming",
    nameAr: "تجميل القطط",
    services: [
      {
        nameEn: "Cat Grooming",
        nameAr: "تجميل القطط",
        animalType: AnimalType.CAT,
        requiresDoctor: false,
        durationMinutes: 60,
        variants: [
          { labelEn: "Shower Only", labelAr: "حمام فقط", priceSar: 60, isDefault: true },
          { labelEn: "Haircut", labelAr: "قص شعر", priceSar: 90 },
          { labelEn: "Full Grooming", labelAr: "تجميل كامل", priceSar: 120 },
        ],
      },
    ],
  },
  {
    key: "dog-grooming",
    nameEn: "Dog Grooming",
    nameAr: "تجميل الكلاب",
    services: [
      {
        nameEn: "Dog Grooming — Shower Only",
        nameAr: "تجميل الكلاب — حمام فقط",
        animalType: AnimalType.DOG,
        requiresDoctor: false,
        durationMinutes: 45,
        variants: [
          { labelEn: "Small Dog", labelAr: "كلب صغير", priceSar: 120, isDefault: true },
          { labelEn: "Medium Dog", labelAr: "كلب متوسط", priceSar: 140 },
          { labelEn: "Large Dog", labelAr: "كلب كبير", priceSar: 170 },
          { labelEn: "XLarge Dog", labelAr: "كلب كبير جدًا", priceSar: 190 },
        ],
      },
      {
        nameEn: "Dog Grooming — Haircut & Shower",
        nameAr: "تجميل الكلاب — قص وحمام",
        animalType: AnimalType.DOG,
        requiresDoctor: false,
        durationMinutes: 75,
        variants: [
          { labelEn: "Small Dog", labelAr: "كلب صغير", priceSar: 150, isDefault: true },
          { labelEn: "Medium Dog", labelAr: "كلب متوسط", priceSar: 200 },
          { labelEn: "Large Dog", labelAr: "كلب كبير", priceSar: 250 },
          { labelEn: "XLarge Dog", labelAr: "كلب كبير جدًا", priceSar: 300 },
          { labelEn: "XXLarge Dog", labelAr: "كلب ضخم", priceSar: 350 },
        ],
      },
    ],
  },
]

const DOCTORS = [
  {
    nameEn: "Dr. Mohammed Absher",
    nameAr: "د. محمد ابشر",
    titleEn: "Professor",
    titleAr: "بروفيسور",
  },
  {
    nameEn: "Dr. Mohammed Mujahid",
    nameAr: "د. محمد مجاهد",
    titleEn: "General Practitioner",
    titleAr: "طبيب عام",
  },
]

// Daily 9:00-23:00, Friday (weekday 5) 15:00-23:00 — from the client's WhatsApp notes.
const WEEKLY_HOURS = [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
  weekday,
  isClosed: false,
  startTime: weekday === 5 ? "15:00" : "09:00",
  endTime: "23:00",
}))

async function main() {
  for (const cat of CATEGORIES) {
    const category = await prisma.clinicServiceCategory.upsert({
      where: { id: cat.key },
      update: { nameEn: cat.nameEn, nameAr: cat.nameAr },
      create: { id: cat.key, nameEn: cat.nameEn, nameAr: cat.nameAr },
    })

    for (const svc of cat.services) {
      const existing = await prisma.clinicService.findFirst({ where: { nameEn: svc.nameEn } })
      const service = existing
        ? await prisma.clinicService.update({
            where: { id: existing.id },
            data: {
              nameAr: svc.nameAr,
              categoryId: category.id,
              animalType: svc.animalType,
              requiresDoctor: svc.requiresDoctor,
              durationMinutes: svc.durationMinutes,
            },
          })
        : await prisma.clinicService.create({
            data: {
              nameEn: svc.nameEn,
              nameAr: svc.nameAr,
              categoryId: category.id,
              animalType: svc.animalType,
              requiresDoctor: svc.requiresDoctor,
              durationMinutes: svc.durationMinutes,
            },
          })

      await prisma.clinicServiceVariant.deleteMany({ where: { serviceId: service.id } })
      await prisma.clinicServiceVariant.createMany({
        data: svc.variants.map((v, i) => ({
          serviceId: service.id,
          labelEn: v.labelEn ?? null,
          labelAr: v.labelAr ?? null,
          priceSar: v.priceSar,
          isDefault: v.isDefault ?? i === 0,
          sortOrder: i,
        })),
      })
    }
    console.log(`Seeded category: ${cat.nameEn} (${cat.services.length} services)`)
  }

  const doctorIds: string[] = []
  for (const d of DOCTORS) {
    const doctor = await prisma.doctor.upsert({
      where: { id: d.nameEn.toLowerCase().replace(/[^a-z]+/g, "-") },
      update: { nameAr: d.nameAr, titleEn: d.titleEn, titleAr: d.titleAr },
      create: {
        id: d.nameEn.toLowerCase().replace(/[^a-z]+/g, "-"),
        nameEn: d.nameEn,
        nameAr: d.nameAr,
        titleEn: d.titleEn,
        titleAr: d.titleAr,
      },
    })
    doctorIds.push(doctor.id)

    await prisma.doctorWorkingHours.deleteMany({ where: { doctorId: doctor.id } })
    await prisma.doctorWorkingHours.createMany({
      data: WEEKLY_HOURS.map((h) => ({
        doctorId: doctor.id,
        weekday: h.weekday,
        startTime: h.startTime,
        endTime: h.endTime,
        isActive: !h.isClosed,
      })),
    })
  }
  console.log(`Seeded ${DOCTORS.length} doctors with weekly hours`)

  for (const h of WEEKLY_HOURS) {
    await prisma.clinicWorkingHours.upsert({
      where: { weekday: h.weekday },
      update: h,
      create: h,
    })
  }
  console.log("Seeded clinic-wide working hours")

  // The client didn't specify which doctor handles which service, so both
  // doctors are linked to every doctor-required service by default — the
  // admin can narrow this down per service later.
  const doctorRequiredServices = await prisma.clinicService.findMany({
    where: { requiresDoctor: true },
    select: { id: true },
  })
  for (const svc of doctorRequiredServices) {
    for (const doctorId of doctorIds) {
      await prisma.doctorService.upsert({
        where: { doctorId_serviceId: { doctorId, serviceId: svc.id } },
        update: {},
        create: { doctorId, serviceId: svc.id },
      })
    }
  }
  console.log(`Linked ${doctorIds.length} doctors to ${doctorRequiredServices.length} services`)
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
