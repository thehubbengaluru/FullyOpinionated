'use client'

import { useState } from 'react'

export default function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false)
  const [email, setEmail] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitted(true)
  }

  if (submitted) {
    return <p className="footer__confirm">Thanks — you&apos;re on the list.</p>
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="footer__form-row">
        <label htmlFor="email-input" className="sr-only">
          Email address
        </label>
        <input
          type="email"
          id="email-input"
          name="email"
          className="footer__input"
          placeholder="your@email.com"
          autoComplete="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <button type="submit" className="footer__btn">
          Subscribe
        </button>
      </div>
    </form>
  )
}
