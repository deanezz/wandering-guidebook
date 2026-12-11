import { useState } from 'react';

// The sign-up block is visual for now: nothing is stored until the newsletter is switched on.
export function NewsletterForm() {
  const [sent, setSent] = useState(false);
  return <section className="newsletter reveal" aria-labelledby="newsletter-title">
    <div><div className="eyebrow">Newsletter</div><h2 id="newsletter-title">New destinations, straight to your inbox</h2><p>Fresh guides, best-value finds and honest tips from the road. No spam, ever.</p></div>
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <label htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" type="email" required placeholder="you@example.com" autoComplete="email"/>
      <button type="submit">Subscribe</button>
      {sent && <p role="status">The newsletter opens soon. Your email has not been saved yet.</p>}
    </form>
  </section>;
}
