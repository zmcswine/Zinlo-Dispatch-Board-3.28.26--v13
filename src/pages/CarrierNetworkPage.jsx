
import Layout from '../components/Layout'
import { carrierNetworkData } from '../marketplaceData'

function NetworkCard({ carrier }) {
  const riskTone = carrier.safety.toLowerCase().includes('medium') ? 'warn' : 'safe'
  return (
    <article className="glass-card network-card">
      <div className="section-title-row">
        <div>
          <h3>{carrier.name}</h3>
          <p className="muted no-margin">{carrier.mc} · {carrier.status}</p>
        </div>
        <span className={`score-pill ${riskTone}`}>{carrier.score} / 100</span>
      </div>
      <div className="market-grid compact-grid">
        <div><span className="label">Equipment</span><strong>{carrier.equipment.join(', ')}</strong></div>
        <div><span className="label">Service Area</span><strong>{carrier.serviceAreas.join(', ')}</strong></div>
        <div><span className="label">Safety</span><strong>{carrier.safety}</strong></div>
        <div><span className="label">On-Time</span><strong>{carrier.onTime}</strong></div>
      </div>
      <div className="market-card-actions">
        <button className="primary-btn">Invite to Bid</button>
        <button className="ghost-btn compact">Open Profile</button>
      </div>
    </article>
  )
}

export default function CarrierNetworkPage() {
  return (
    <Layout>
      <section className="page-header marketplace-hero" data-help-id="carrier-network-hero">
        <div>
          <span className="eyebrow">Carrier Network</span>
          <h2>Build a trusted carrier ecosystem around your operation</h2>
          <p className="muted max-copy">Rank carriers by fit, coverage, and insurance risk so you can cover freight faster while protecting service quality.</p>
        </div>
        <div className="hero-actions">
          <button className="primary-btn">Invite Carrier</button>
          <button className="ghost-btn">Export Network</button>
        </div>
      </section>

      <section className="grid-3 top-space-sm">
        <article className="dashboard-widget-card tone-operations">
          <div className="dashboard-widget-topline"><span className="dashboard-widget-icon">🤝</span><div><div className="dashboard-widget-label">Network</div><div className="dashboard-widget-value dashboard-widget-value-small">{carrierNetworkData.length} active carriers</div></div></div>
          <p className="dashboard-widget-note">Preferred and backup capacity in one network layer.</p>
        </article>
        <article className="dashboard-widget-card tone-growth">
          <div className="dashboard-widget-topline"><span className="dashboard-widget-icon">🛡️</span><div><div className="dashboard-widget-label">Risk</div><div className="dashboard-widget-value dashboard-widget-value-small">82 avg safety score</div></div></div>
          <p className="dashboard-widget-note">Insurance-aware ranking helps reduce claim exposure.</p>
        </article>
        <article className="dashboard-widget-card tone-automation">
          <div className="dashboard-widget-topline"><span className="dashboard-widget-icon">⚡</span><div><div className="dashboard-widget-label">Coverage</div><div className="dashboard-widget-value dashboard-widget-value-small">4-state avg lane overlap</div></div></div>
          <p className="dashboard-widget-note">Quickly match loads with carriers already positioned in-network.</p>
        </article>
      </section>

      <section className="market-list top-space" data-help-id="carrier-network-list">
        {carrierNetworkData.map((carrier) => <NetworkCard key={carrier.id} carrier={carrier} />)}
      </section>
    </Layout>
  )
}
