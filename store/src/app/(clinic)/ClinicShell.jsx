"use client"

import { LanguageProvider } from "./i18n/LanguageContext.jsx"
import Navbar from "./components/Navbar.jsx"
import Footer from "./components/Footer.jsx"

// Shared shell for every clinic page (home, /book, …): language context,
// header and footer stay mounted once instead of being re-created per page.
export default function ClinicShell({ children }) {
  return (
    <LanguageProvider>
      <Navbar />
      {children}
      <Footer />
    </LanguageProvider>
  )
}
