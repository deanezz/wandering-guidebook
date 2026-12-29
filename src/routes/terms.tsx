import { createFileRoute } from '@tanstack/react-router';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/terms')({
  head: () => pageMeta('Terms of Use', 'Terms for using the Elsewhere travel discovery website.'),
  component: Terms,
});

function Terms() {
  return (
    <main className="page-container">
      <section className="collection-intro">
        <div className="eyebrow">Website information</div>
        <h1>Terms of use.</h1>
        <p>These are provisional terms for the Elsewhere beta. They are a plain-language notice, not a substitute for a reviewed legal agreement.</p>
      </section>
      <section className="section">
        <h2>1. About Elsewhere</h2>
        <p>ELSEWHERE is an unregistered independent project operated by João Mendes, an individual operator in Portugal (postal code 4715-572).. It is not currently a registered company or separate legal entity. Contact: <a href="mailto:Bm648377777@gmail.com">Bm648377777@gmail.com</a>.</p>
        <h2>2. Beta service</h2>
        <p>The website provides travel inspiration, editorial guides and planning features. Features and content may change while the service is in beta. Published guides are free to read during the beta.</p>
        <h2>3. Content and accuracy</h2>
        <p>Travel information can change. We aim to label personal experiences and researched recommendations, but cannot guarantee that prices, availability, opening hours, transport information or third-party listings are complete or current. Check important details with the relevant provider before making plans.</p>
        <h2>4. Third-party services</h2>
        <p>Links, listings and integrations may lead to services operated by other organisations. Their own terms, prices and privacy notices apply. Elsewhere does not control third-party services.</p>
        <h2>5. Acceptable use and intellectual property</h2>
        <p>Do not misuse the website, interfere with its operation, attempt unauthorised access or copy content in a way that infringes applicable rights. Content remains with its respective rights holder.</p>
        <h2>6. Changes and contact</h2>
        <p>These provisional terms may be updated as the beta develops. Questions can be sent to <a href="mailto:Bm648377777@gmail.com">Bm648377777@gmail.com</a>.</p>
        <p><strong>Before public launch:</strong> these terms require review and completion with the operator's full legal identity and any applicable consumer, liability and dispute-resolution information.</p>
      </section>
    </main>
  );
}
