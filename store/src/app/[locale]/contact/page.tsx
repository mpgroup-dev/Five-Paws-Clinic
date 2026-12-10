import { isValidLocale } from "@/i18n/getDictionary"
import { notFound } from "next/navigation"
import { Phone, Mail, MapPin, MessageCircle, Building2 } from "lucide-react"
import { COMPANY } from "@/lib/company"

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isValidLocale(locale)) notFound()
  const ar = locale === "ar"

  return (
    <div className="container-page max-w-2xl py-12">
      <h1 className="mb-6 text-2xl font-bold text-brand-dark">{ar ? "تواصل معنا" : "Contact Us"}</h1>
      <div className="space-y-4">
        <Row
          icon={<Building2 size={18} />}
          label={ar ? "بيانات المنشأة" : "Company"}
          value={
            ar
              ? `${COMPANY.legalNameAr} — س.ت ${COMPANY.crNumber} — الرقم الضريبي ${COMPANY.vatNumber}`
              : `${COMPANY.legalNameEn} — CR ${COMPANY.crNumber} — VAT ${COMPANY.vatNumber}`
          }
        />
        <Row icon={<MapPin size={18} />} label={ar ? "العنوان" : "Address"} value={ar ? COMPANY.addressAr : COMPANY.addressEn} />
        {COMPANY.phone && <Row icon={<Phone size={18} />} label={ar ? "الهاتف" : "Phone"} value={COMPANY.phone} ltr />}
        {COMPANY.whatsapp && (
          <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="block">
            <Row icon={<MessageCircle size={18} />} label="WhatsApp" value={ar ? "تواصل عبر واتساب" : "Chat on WhatsApp"} />
          </a>
        )}
        {COMPANY.email && <Row icon={<Mail size={18} />} label={ar ? "البريد الإلكتروني" : "Email"} value={COMPANY.email} ltr />}
      </div>
    </div>
  )
}

function Row({ icon, label, value, ltr }: { icon: React.ReactNode; label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-white p-4">
      <span className="text-brand">{icon}</span>
      <div>
        <p className="text-xs font-semibold text-foreground/50">{label}</p>
        <p className="font-medium" dir={ltr ? "ltr" : undefined}>
          {value}
        </p>
      </div>
    </div>
  )
}
