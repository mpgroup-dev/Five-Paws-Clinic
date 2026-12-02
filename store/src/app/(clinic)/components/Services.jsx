import { useEffect, useState } from 'react'
import { Stethoscope, ArrowRight, PawPrint, Info } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext.jsx'
import { useBooking } from '../booking/BookingContext.jsx'

export default function Services() {
  const { t, dir, lang } = useLang()
  const { openBooking } = useBooking()
  const Arrow = dir === 'rtl' ? ArrowRight : ArrowRight
  const [services, setServices] = useState([])

  useEffect(() => {
    fetch('/api/clinic-services')
      .then((r) => r.json())
      .then((d) => {
        const all = (d.categories ?? []).flatMap((c) => c.services)
        const featured = all.filter((s) => s.isFeatured)
        setServices((featured.length ? featured : all).slice(0, 6))
      })
  }, [])

  return (
    <section id="services" className="section services">
      <div className="container">
        <div className="section-head section-head--center reveal">
          <span className="eyebrow">
            <PawPrint size={14} /> {t('services.eyebrow')}
          </span>
          <h2 className="section-title">{t('services.title')}</h2>
          <p className="section-sub">{t('services.sub')}</p>
        </div>

        <div className="services__grid">
          {services.map((s, i) => {
            const name = lang === 'ar' ? s.nameAr : s.nameEn
            const desc = lang === 'ar' ? s.descriptionAr : s.descriptionEn
            const prices = s.variants.map((v) => Number(v.priceSar))
            const priceLabel = prices.length
              ? prices.length > 1
                ? `${Math.min(...prices)}–${Math.max(...prices)} ${t('booking.sar')}`
                : `${prices[0]} ${t('booking.sar')}`
              : null
            return (
              <article className="service-card reveal" data-delay={(i % 3) + 1} key={s.id}>
                <span className="service-card__icon">
                  <Stethoscope size={26} />
                </span>
                <h3 className="service-card__title">{name}</h3>
                {priceLabel && <p className="service-card__price">{priceLabel}</p>}
                {desc && <p className="service-card__desc">{desc}</p>}
                <button className="service-card__link" onClick={() => openBooking(s.id)}>
                  {t('services.book')}
                  <Arrow size={16} className="service-card__arrow" />
                </button>
              </article>
            )
          })}
        </div>

        <p className="services__note reveal">
          <Info size={15} />
          {t('services.disclaimer')}
        </p>
      </div>
    </section>
  )
}
