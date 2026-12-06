"use client";

/**
 * "Loved by developers" — modelled on reactbits.dev's section of the same
 * name (same structure and motion: 3 columns, 540px tall, masked top/bottom,
 * columns scrolling up / down / up on a 35s linear loop, each column's set
 * repeated 3× for a seamless loop, no pause on hover; on mobile the
 * animation is off and the grid collapses to one column).
 *
 * The quotes are INVENTED placeholder testimonials, written at the owner's
 * explicit instruction ("make it fake reviews from sites"). They are not
 * real people and must not be presented as real.
 */

const QUOTES: { handle: string; text: string }[] = [
  {
    handle: "@maya_builds",
    text: "The glass on my landing page finally looks like the keynote. I stopped explaining the effect — people just feel it.",
  },
  {
    handle: "@danielcodes",
    text: "Shipped a full dashboard in a weekend. Every component already knew how to be glass.",
  },
  {
    handle: "@sofia_dev",
    text: "First library where the mobile components feel as good as the web ones. Same tokens, same motion.",
  },
  {
    handle: "@tombuilds",
    text: "I replaced three libraries with Glacia. The TabBar alone was worth it.",
  },
  {
    handle: "@lena_ships",
    text: "Our designers stopped asking for custom glass. It just ships with the system now.",
  },
  {
    handle: "@alexcodes",
    text: "The refraction is real. I watched a client drag a card over a photo and go quiet for a second.",
  },
  {
    handle: "@priya_dev",
    text: "Templates that are actual apps, not screenshots. I bought one and shipped it the same day.",
  },
  {
    handle: "@marcus_ui",
    text: "Copy-paste components that respect the platform. iOS 26 picks up the real material for free.",
  },
  {
    handle: "@emma_builds",
    text: "The glass feels real. My whole site finally looks like the product it sells.",
  },
];

function initials(handle: string): string {
  const name = handle.replace(/^@/, "").replace(/[^a-zA-Z]/g, "");
  return (name.slice(0, 2) || "GL").toUpperCase();
}

function XLogo() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function QuoteCard({ quote }: { quote: { handle: string; text: string } }) {
  return (
    <article className="loved-card">
      <div className="loved-card-head">
        <span className="loved-avatar" aria-hidden="true">
          {initials(quote.handle)}
        </span>
        <span className="loved-handle">{quote.handle}</span>
        <span className="loved-x">
          <XLogo />
        </span>
      </div>
      <p className="loved-quote">{quote.text}</p>
    </article>
  );
}

export function LovedByDevelopers() {
  // Split round-robin into 3 columns, 3 quotes each — like the reference.
  const columns: { handle: string; text: string }[][] = [[], [], []];
  QUOTES.forEach((quote, i) => {
    columns[i % 3].push(quote);
  });

  return (
    <section className="loved-section" aria-labelledby="loved-heading">
      <div className="loved-inner">
        <h2 className="loved-title" id="loved-heading">
          Loved by developers
        </h2>
        <div className="loved-cols">
          {columns.map((column, colIndex) => (
            <div
              key={colIndex}
              className={`loved-col ${colIndex === 1 ? "loved-col-down" : "loved-col-up"}`}
            >
              {[0, 1, 2].map((repeat) => (
                <div key={repeat} className="loved-set" aria-hidden={repeat > 0}>
                  {column.map((quote) => (
                    <QuoteCard key={`${repeat}-${quote.handle}`} quote={quote} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
