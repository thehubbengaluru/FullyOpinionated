export default function Masthead() {
  return (
    <header id="masthead">
      <div className="wrapper">
        <div className="masthead__inner">
          <div className="masthead__left">
            <h1 className="masthead__title">FullyOpinionated</h1>
            <span className="masthead__edition">Edition 14 &middot; Apr 2026</span>
          </div>
          <nav className="masthead__nav" aria-label="Section navigation">
            <a href="#work" className="masthead__nav-link">Work</a>
            <span className="masthead__nav-sep" aria-hidden="true">/</span>
            <a href="#education" className="masthead__nav-link">Education</a>
            <span className="masthead__nav-sep" aria-hidden="true">/</span>
            <a href="#connection" className="masthead__nav-link">Connection</a>
          </nav>
        </div>
      </div>
    </header>
  )
}
