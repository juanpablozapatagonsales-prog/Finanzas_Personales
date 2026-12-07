import SiteHeader from "../../../shared/components/SiteHeader.jsx";

export default function AuthCard({ title, subtitle, children }) {
  return (
    <>
      <SiteHeader variant="app" />
      <section className="section fp-auth-section">
        <div className="container">
          <div className="columns is-centered">
            <div className="column is-5-desktop is-7-tablet">
              <div className="box p-5 fp-auth-card">
                <h1 className="title is-3 mb-1">{title}</h1>
                <p className="subtitle is-6 fp-muted mb-5">{subtitle}</p>
                {children}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
