import { useEffect } from 'react'

// Observes all `.reveal` elements and adds `.is-visible` as they enter the
// viewport. Also watches the DOM for `.reveal` elements added later (e.g.
// service cards that load asynchronously from the API), so they still
// animate in instead of staying invisible forever.
export function useScrollReveal() {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReduced || !('IntersectionObserver' in window)) {
      const markVisible = () => {
        document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => el.classList.add('is-visible'))
      }
      markVisible()
      const fallbackObserver = new MutationObserver(markVisible)
      fallbackObserver.observe(document.body, { childList: true, subtree: true })
      return () => fallbackObserver.disconnect()
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    const observeNew = (root) => {
      root.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => io.observe(el))
    }
    observeNew(document)

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return
          if (node.matches?.('.reveal:not(.is-visible)')) io.observe(node)
          observeNew(node)
        })
      }
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}
