
import Layout from '../components/Layout'
import { marketplaceLoads } from '../marketplaceData'
import { formatCurrency } from '../data/dispatchData'

const watchlist = [
  { lane: 'Atlanta, GA → Dallas, TX', targetRate: '$2,700+', confidence: 'High', note: 'Strong industrial outbound lane with repeat demand.' },
  { lane: 'Charlotte, NC → Nashville, TN', targetRate: '$1,550+', confidence: 'Medium', note: 'Good partial consolidation opportunities.' },
  { lane: 'Birmingham, AL → Savannah, GA', targetRate: '$2,050+', confidence: 'High', note: 'Time-sensitive construction freight continues to trend up.' },
]

export default function LoadBoardPage() {
  return (
    <Layout>
      <section className="page-header marketplace-hero" data-help-id="loadboard-hero">
        <div>
          <span className="eyebrow">Load Board</span>
          <h2>AI-prioritized lanes, bids, and booking readiness</h2>
          <p className="muted max-copy">Surface the right loads fast with marketplace scoring, lane watchlists, and booking-readiness indicators tied to your operating profile.</p>
        </div>
        <div className="hero-actions">
          <button className="primary-btn">Create Saved Search</button>
          <button className="ghost-btn">Export Opportunities</button>
        </div>
      </section>

      <section className="grid-2 top-space-sm">
        <article className="glass-card" data-help-id="loadboard-opportunities">
          <div className="section-title-row">
            <div>
              <h3>Top booking opportunities</h3>
              <p className="muted no-margin">Recommended by margin signal, urgency, and equipment fit.</p>
            </div>
          </div>
          <div className="stack-list">
            {marketplaceLoads.slice(0, 3).map((load, index) => (
              <div key={load.id} className="stack-row">
                <div className="stack-rank">#{index + 1}</div>
                <div>
                  <strong>{load.origin} → {load.destination}</strong>
                  <p className="muted no-margin">{load.commodity} · {load.equipment}</p>
                </div>
                <div className="stack-metrics">
                  <strong>{formatCurrency(load.rate)}</strong>
                  <span>{load.miles} mi</span>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="glass-card" data-help-id="loadboard-watchlist">
          <div className="section-title-row">
            <div>
              <h3>Lane watchlist</h3>
              <p className="muted no-margin">Keep your dispatchers focused on the best recurring opportunities.</p>
            </div>
          </div>
          <div className="stack-list">
            {watchlist.map((item) => (
              <div key={item.lane} className="watchlist-card">
                <div className="market-chip-row">
                  <span className="market-chip">{item.confidence} Confidence</span>
                  <span className="market-chip">{item.targetRate}</span>
                </div>
                <strong>{item.lane}</strong>
                <p className="muted">{item.note}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </Layout>
  )
}
