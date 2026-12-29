import { createFileRoute } from '@tanstack/react-router';
import { Mail } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/contact')({
  head: () => pageMeta('Contact Elsewhere', 'Contact the Elsewhere project operator.'),
  component: Contact,
});

function Contact() {
  return (
    <main className="page-container">
      <section className="collection-intro">
        <div className="eyebrow">Get in touch</div>
        <h1>Contact Elsewhere.</h1>
        <p>Questions, corrections, feedback or partnership enquiries are welcome.</p>
        <p><Mail size={18} aria-hidden="true" /> <a href="mailto:Bm648377777@gmail.com">Bm648377777@gmail.com</a></p>
      </section>
      <section className="section">
        <h2>Project information</h2>
        <p>ELSEWHERE is currently an unregistered independent project operated by João Mendes, an individual operator in Portugal (postal code 4715-572).. It is not a registered company or separate legal entity.</p>
      </section>
    </main>
  );
}
