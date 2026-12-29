import { createFileRoute } from '@tanstack/react-router';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/privacy')({
  head: () => pageMeta('Privacy Notice', 'Provisional privacy information for the Elsewhere beta.'),
  component: Privacy,
});

function Privacy() {
  return (
    <main className="page-container">
      <section className="collection-intro">
        <div className="eyebrow">Your information</div>
        <h1>Privacy notice.</h1>
        <p>This is an initial transparency notice for the Elsewhere beta. It is not yet a complete GDPR privacy notice.</p>
      </section>
      <section className="section">
        <h2>Who operates this project</h2>
        <p>ELSEWHERE is an unregistered independent project operated by João Mendes, an individual operator in Portugal (postal code 4715-572)., not a registered company or separate legal entity. For privacy enquiries, contact <a href="mailto:Bm648377777@gmail.com">Bm648377777@gmail.com</a>.</p>
        <h2>Information used by the website</h2>
        <p>If you create or use an account, the website uses Supabase authentication to manage sign-in and session information. Features you choose to use may involve information you submit, such as saved places or trip details. The website and its hosting infrastructure may also process technical information needed to deliver and secure the service.</p>
        <h2>Why information is used</h2>
        <p>Account and session information is used to provide sign-in and account features. Information you submit is used to provide the feature you request. Technical information is used to operate, maintain and protect the website.</p>
        <h2>External services</h2>
        <p>The website may connect to third-party travel, authentication, hosting or other services. Those providers may process information under their own terms and privacy notices. The complete provider list and applicable international-transfer details must be confirmed before launch.</p>
        <h2>Your rights</h2>
        <p>Depending on the circumstances and applicable law, you may have rights to access, correct, erase, restrict or object to certain processing, and to lodge a complaint with the Portuguese data protection authority (CNPD). Contact us first at <a href="mailto:Bm648377777@gmail.com">Bm648377777@gmail.com</a> to make a privacy request.</p>
        <h2>Details still to be completed</h2>
        <p>This notice does not yet specify the full categories of personal data, legal bases, retention periods, complete processor list, cookie and analytics behaviour, international transfers or a verified controller identity. These details must be audited and added before this page is treated as the final GDPR notice.</p>
      </section>
    </main>
  );
}
