import NewsletterForm from './NewsletterForm'

export default function Footer() {
  return (
    <footer id="footer">
      <div className="wrapper">
        <div className="footer__inner">
          <div className="footer__newsletter">
            <p className="footer__newsletter-label">Get the next edition in your inbox.</p>
            <NewsletterForm />
          </div>
          <nav className="footer__links" aria-label="Footer navigation">
            <a href="#" className="footer__link">About</a>
            <span className="footer__links-sep" aria-hidden="true">&middot;</span>
            <a href="#" className="footer__link">Archive</a>
            <span className="footer__links-sep" aria-hidden="true">&middot;</span>
            <a href="#" className="footer__link">Submit a Story</a>
          </nav>
        </div>
        <div className="footer__bottom">
          <p className="footer__tagline">Three verticals. Curated signal. No noise.</p>
          <p className="footer__copy">&copy; 2026 FullyOpinionated. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
