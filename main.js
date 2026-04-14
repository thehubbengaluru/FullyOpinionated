/* ============================================================
   FULLYOPINIONATED — main.js
   Handles:
     1. Dynamic card rendering from data/news.json
     2. Scroll-triggered animations via IntersectionObserver
     3. Newsletter form stub
   ============================================================ */

'use strict';

// --- HELPERS -----------------------------------------------

/**
 * Returns the CSS class for a section tag chip on a card.
 * @param {string} section
 */
function sectionTagClass(section) {
  const map = { work: 'tag--work', education: 'tag--education', connection: 'tag--connection' };
  return map[section] || 'tag--work';
}

/**
 * Formats an ISO-ish date string for display.
 * Falls back gracefully to the raw string.
 * @param {string} dateStr
 */
function formatDate(dateStr) {
  return dateStr;
}

/**
 * Escapes HTML special characters to prevent injection.
 * @param {string} str
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// --- CARD BUILDERS -----------------------------------------

/**
 * Builds HTML for the featured (full-width) card.
 * @param {Object} item  — news item from JSON
 * @param {number} index — grid animation index
 */
function buildFeaturedCard(item, index) {
  const tagClass = sectionTagClass(item.section);
  return `
    <article
      class="card card--featured animate-on-scroll"
      style="--index: ${index}"
      role="article"
    >
      <div class="card__tag-row">
        <span class="card__story-tag ${tagClass}">${escapeHtml(item.tag)}</span>
      </div>
      <h2 class="card__headline">${escapeHtml(item.headline)}</h2>
      <p class="card__summary">${escapeHtml(item.summary)}</p>
      <div class="card__meta">
        <span class="card__source">${escapeHtml(item.source)}</span>
        <span class="card__dot" aria-hidden="true">&middot;</span>
        <time class="card__date">${escapeHtml(formatDate(item.published_date))}</time>
      </div>
      <a
        class="card__link"
        href="${escapeHtml(item.source_url)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Read full story: ${escapeHtml(item.headline)}"
      >Read story &rarr;</a>
    </article>
  `.trim();
}

/**
 * Builds HTML for a secondary (1/3-width) card.
 * @param {Object} item  — news item from JSON
 * @param {number} index — grid animation index
 */
function buildSecondaryCard(item, index) {
  const tagClass = sectionTagClass(item.section);
  return `
    <article
      class="card card--secondary animate-on-scroll"
      style="--index: ${index}"
      data-url="${escapeHtml(item.source_url)}"
      role="article"
    >
      <div class="card__tag-row">
        <span class="card__story-tag ${tagClass}">${escapeHtml(item.tag)}</span>
      </div>
      <h3 class="card__headline">${escapeHtml(item.headline)}</h3>
      <p class="card__summary">${escapeHtml(item.summary)}</p>
      <div class="card__meta">
        <span class="card__source">${escapeHtml(item.source)}</span>
        <span class="card__dot" aria-hidden="true">&middot;</span>
        <time class="card__date">${escapeHtml(formatDate(item.published_date))}</time>
      </div>
    </article>
  `.trim();
}

// --- CARD RENDERING ----------------------------------------

/**
 * Renders all cards for a single section into its .card-grid element.
 * The item with is_featured: true becomes the featured card.
 * Remaining items become secondary cards.
 * @param {string}   sectionKey  — "work" | "education" | "connection"
 * @param {Object[]} items       — array of news items for this section
 */
function renderSection(sectionKey, items) {
  const grid = document.querySelector(`.card-grid[data-section="${sectionKey}"]`);
  if (!grid) return;

  const featured = items.find(item => item.is_featured);
  const secondary = items.filter(item => !item.is_featured);

  let html = '';
  let animIndex = 0;

  if (featured) {
    html += buildFeaturedCard(featured, animIndex++);
  }

  secondary.forEach(item => {
    html += buildSecondaryCard(item, animIndex++);
  });

  grid.innerHTML = html;
}

// --- SCROLL ANIMATIONS -------------------------------------

/**
 * Sets up an IntersectionObserver that adds .is-visible to any
 * .animate-on-scroll element once it enters the viewport.
 * Each observed element is unobserved after it becomes visible
 * (animations only fire once, on the way down).
 */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  // Observe all elements with the animation class — including those
  // already in the DOM (e.g. section headers) and re-run after
  // dynamic card injection via observeNewCards().
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });

  return observer;
}

/**
 * Observes any newly-injected .animate-on-scroll cards that the
 * initial observer pass may have missed (injected after DOMContentLoaded).
 * @param {IntersectionObserver} observer
 */
function observeNewCards(observer) {
  document.querySelectorAll('.card.animate-on-scroll').forEach(el => {
    observer.observe(el);
  });
}

// --- NEWSLETTER FORM ----------------------------------------

/**
 * Wires up the newsletter signup form with an inline
 * confirmation message. No redirect, no real API in v1.
 */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  const confirmMsg = document.getElementById('newsletter-confirm');
  if (!form || !confirmMsg) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const emailInput = form.querySelector('input[type="email"]');
    if (!emailInput || !emailInput.value.trim()) return;

    // Hide the form row, show confirmation
    const formRow = form.querySelector('.footer__form-row');
    if (formRow) formRow.style.display = 'none';
    confirmMsg.removeAttribute('hidden');
  });
}

// --- CARD CLICK PASSTHROUGH --------------------------------

/**
 * Allows clicking anywhere on a secondary card (which has no
 * explicit <a> tag) to open the source URL. Falls through
 * gracefully if source_url is not set.
 */
function initCardClickthrough() {
  document.addEventListener('click', function (e) {
    const card = e.target.closest('.card--secondary');
    if (!card) return;
    // If user clicked a link inside the card, let it handle itself
    if (e.target.closest('a')) return;

    const source = card.querySelector('.card__source');
    if (!source) return;

    // Secondary cards store their URL in a data attribute set during render
    const url = card.dataset.url;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  });
}

// --- BOOTSTRAP ---------------------------------------------

document.addEventListener('DOMContentLoaded', async function () {
  const observer = initScrollAnimations();
  initNewsletterForm();

  try {
    const response = await fetch('./data/news.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Render each section
    ['work', 'education', 'connection'].forEach(section => {
      if (data[section]) {
        renderSection(section, data[section]);
      }
    });

    // After injecting cards, observe them for scroll animations
    observeNewCards(observer);

  } catch (err) {
    console.error('FullyOpinionated: failed to load news data.', err);
    // Graceful degradation — sections remain empty but page is usable
  }
});

// Attach click passthrough after DOM ready (works on delegated events)
document.addEventListener('DOMContentLoaded', initCardClickthrough);
