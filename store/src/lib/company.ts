// Official company details, taken from the Commercial Registration certificate
// and the ZATCA VAT certificate. Payment gateways compare what the website shows
// against these documents, so keep them identical.
//
// Contact fields (phone / whatsapp / email) stay null until the client confirms
// real values — the UI only renders rows that are set, so nothing fake is shown.

export const COMPANY = {
  legalNameAr: "شركة ذا فايف باوز",
  legalNameEn: "The Five Paws",
  entityTypeAr: "شركة ذات مسؤولية محدودة",
  entityTypeEn: "Limited Liability Company",
  crNumber: "7050996623",
  vatNumber: "314079100800003",
  addressAr: "حي أحد، الدمام 32264، المملكة العربية السعودية",
  addressEn: "Uhud District, Dammam 32264, Saudi Arabia",
  phone: "+966 579 775 665" as string | null,
  whatsapp: "https://wa.me/966579775665" as string | null,
  email: null as string | null,
}
