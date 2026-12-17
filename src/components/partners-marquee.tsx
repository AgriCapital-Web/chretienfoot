import agriCapitalLogo from "@/assets/Logo  AgriCapital -V2-.png";

const partners = [
  { name: "MIPER", kind: "wordmark" },
  { name: "AgriCapital", kind: "image" },
  { name: "Académie Meless Dogu", kind: "wordmark" },
] as const;

function PartnerItems() {
  return (
    <>
      {partners.map((partner) => (
        <div key={partner.name} className="partner-marquee-item">
          {partner.kind === "image" ? (
            <img
              src={agriCapitalLogo}
              alt="AgriCapital"
              width={1893}
              height={1383}
              loading="lazy"
              decoding="async"
              className="partner-logo"
            />
          ) : (
            <span className={partner.name === "MIPER" ? "partner-wordmark partner-wordmark-miper" : "partner-wordmark partner-wordmark-academy"}>
              {partner.name}
            </span>
          )}
        </div>
      ))}
    </>
  );
}

export function PartnersMarquee({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "partners-marquee partners-marquee-compact" : "partners-marquee"} aria-label="Partenaires de CHRÉTIEN FOOT">
      {!compact && <p className="eyebrow mb-5">Avec nous</p>}
      <div className="partners-marquee-window">
        <div className="partners-marquee-track">
          <div className="partners-marquee-group"><PartnerItems /></div>
          <div className="partners-marquee-group" aria-hidden="true"><PartnerItems /></div>
        </div>
      </div>
    </section>
  );
}
