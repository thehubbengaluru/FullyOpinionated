'use client'

import { useEffect } from 'react'

export default function ScrollObserver() {
  useEffect(() => {
    // Add js-loaded to <html> — CSS only activates animations after this
    document.documentElement.classList.add('js-loaded')

    const elements = document.querySelectorAll<HTMLElement>('.animate-on-scroll')

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            obs.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 },
    )

    elements.forEach(el => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return null
}
