
import { useMemo, useState } from 'react'
import Layout from '../components/Layout'
import { marketplaceLoads, loadBoardStats } from '../marketplaceData'
import { formatCurrency } from '../data/dispatchData'

function MarketplaceCard({ item }) {
  return (
    <div className={`market-card ${item.status === 'Covered' ? 'market-card-covered' : ''}`}>
      <div className="market-card-top">
        <div>
          <div className="market-chip-row">
            <span className="market-chip">{item.id}</span>
            <span className={`market-chip tone-${item.urgency.toLowerCase()}`}>{item.urgency} Priority</span>
          </div>
          <h3>{item.origin} → {item.destination}</h3>
          <p className="muted">{item.commodity} · {item.equipment}</p>
        </div>
        <div className="market-rate-block">
          <strong>{formatCurrency(item.rate)}</strong>
          <span>{item.miles} mi</span>
        </div>
      </div>
      <div className="market-grid compact-grid">
        <div><span className="label">Broker</span><strong>{item.broker}</strong></div>
        <div><span className="label">Posted</span><strong>{item.postedAgo}</strong></div>
        <div><span className="label">Status</span><strong>{item.status}</strong></div>
        <div><span className="label">Margin Signal</span><strong>{item.rate > 2000 ? 'Strong' : 'Stable'}</strong></div>
      </div>
      <div className="market-card-actions">
        <button className="primary-btn">Bid / Book</button>
        <button className="ghost-btn compact">Save Lane</button>
      </div>
    </div>
  )
}

export default function MarketplacePage() {
  const [equipmentFilter, setEquipmentFilter] = useState('All')
  const [onlyOpen, setOnlyOpen] = useState(false)

  const filtered = useMemo(() => {
    return marketplaceLoads.filter((item) => {
      const equipmentOk = equipmentFilter === 'All' || item.equipment === equipmentFilter
      const statusOk = !onlyOpen || item.status === 'Open'
      return equipmentOk && statusOk
    })
  }, [equipmentFilter, onlyOpen])

  return (
    <Layout>
      <section className="page-header marketplace-hero" data-help-id="marketplace-hero">
        <div>
          <span className="eyebrow">Marketplace</span>
          <h2>Digital freight marketplace built into your command center</h2>
          <p className="muted max-copy">Discover open freight, price lanes faster, and move from dispatch execution to marketplace growth inside one workspace.</p>
        </div>
        <div className="hero-actions">
          <button className="primary-btn">Post Capacity</button>
          <button className="ghost-btn">Invite Brokers</button>
        </div>
      </section>

      <section className="widget-grid four-up top-space-sm">
        {loadBoardStats.map((stat) => (
          <article key={stat.label} className="dashboard-widget-card tone-growth">
            <div className="dashboard-widget-topline">
              <span className="dashboard-widget-icon">{stat.icon}</span>
              <div>
                <div className="dashboard-widget-label">Marketplace Signal</div>
                <div className="dashboard-widget-value dashboard-widget-value-small">{stat.value}</div>
              </div>
            </div>
            <p className="dashboard-widget-note">{stat.label}</p>
          </article>
        ))}
      </section>

      <section className="glass-card top-space" data-help-id="load-board-filters">
        <div className="section-title-row">
          <div>
            <h3>Find opportunities</h3>
            <p className="muted no-margin">Filter the marketplace by equipment and booking status.</p>
          </div>
          <div className="market-filters">
            <select value={equipmentFilter} onChange={(e) => setEquipmentFilter(e.target.value)}>
              <option>All</option>
              <option>40' Hotshot</option>
              <option>Flatbed</option>
              <option>Step Deck</option>
            </select>
            <label className="checkbox-row">
              <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
              Only open loads
            </label>
          </div>
        </div>
      </section>

      <section className="market-list top-space-sm" data-help-id="load-board-list">
        {filtered.map((item) => <MarketplaceCard key={item.id} item={item} />)}
      </section>
    </Layout>
  )
}
