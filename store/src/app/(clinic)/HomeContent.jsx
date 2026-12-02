"use client"

import { useScrollReveal } from "./hooks/useScrollReveal.js"
import Hero from "./components/Hero.jsx"
import About from "./components/About.jsx"
import Services from "./components/Services.jsx"
import WhyChooseUs from "./components/WhyChooseUs.jsx"
import Gallery from "./components/Gallery.jsx"
import Reviews from "./components/Reviews.jsx"
import Contact from "./components/Contact.jsx"

export default function HomeContent() {
  useScrollReveal()

  return (
    <main>
      <Hero />
      <About />
      <Services />
      <WhyChooseUs />
      <Gallery />
      <Reviews />
      <Contact />
    </main>
  )
}
