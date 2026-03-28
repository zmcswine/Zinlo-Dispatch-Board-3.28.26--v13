import AnimatedCounter from './AnimatedCounter'
import { formatCurrency } from '../../data/dispatchData'

function metricCards({ isDriver, profile, summary, loads }) {
  const assignedLoads = loads.filter((item) => item.driver === (profile?.name || profile?.email)).length || loads.length
  const inTransitCount = loads.filter((item) => ['In Transit', 'At Pickup', 'Picked Up'].includes(item.status)).length
  const automationCoverage = summary.totalLoads > 0
    ? ((summary.readyToFactor + inTransitCount) / (summary.totalLoads * 2)) * 100
    : 0

  return [
    {
      icon: '📈',
      label: isDriver ? 'Assigned Loads' : 'Revenue Managed',
      value: isDriver ? assignedLoads : summary.totalRate,
      formatter: isDriver
        ? (value) => Math.round(value).toLocaleString('en-US')
        : (value) => formatCurrency(value),
      tone: 'revenue',
      note: isDriver ? 'Loads currently connected to this driver profile.' : 'Total booked rate across tenant-scoped loads.',
    },
    {
      icon: '💰',
      label: isDriver ? 'On-Time Workflow' : 'Gross Profit',
      value: isDriver ? 100 : summary.totalProfit,
      formatter: isDriver
        ? (value) => `${Math.round(value)}%`
        : (value) => formatCurrency(value),
      tone: 'profit',
      note: isDriver ? 'Workflow targets met when proof is uploaded on time.' : 'Profit after fuel, driver pay, and other costs.',
    },
    {
      icon: '🚛',
      label: isDriver ? 'Assigned Truck' : 'Active Loads',
      value: isDriver ? (profile?.truckNumber || 'TBD') : summary.totalLoads,
      formatter: typeof (isDriver ? (profile?.truckNumber || 'TBD') : summary.totalLoads) === 'string'
        ? undefined
        : (value) => Math.round(value).toLocaleString('en-US'),
      tone: 'operations',
      note: isDriver ? 'Truck or power unit currently tied to the driver.' : 'Loads currently managed in the active company workspace.',
    },
    {
      icon: '⚡',
      label: isDriver ? 'Proof Completion' : 'Automation Rate',
      value: isDriver ? 100 : automationCoverage,
      formatter: (value) => `${Math.round(value)}%`,
      tone: 'automation',
      note: isDriver ? 'Proof steps keep drivers protected and brokers updated.' : 'Share of loads already moving through automated workflow steps.',
    },
  ]
}

export default function KpiWidgets({ isDriver, profile, summary, loads, loading }) {
  const cards = metricCards({ isDriver, profile, summary, loads })

  return (
    <section className="dashboard-kpi-section top-space" id="dashboard-animated-kpis">
      <div className="section-heading-row">
        <div>
          <h2>Live KPI snapshot</h2>
          <p className="muted">Animated counters help teams read the health of the operation quickly.</p>
        </div>
      </div>

      <div className="dashboard-widget-grid">
        {cards.map((card, index) => {
          const isStringValue = typeof card.value === 'string'
          return (
            <article className={`dashboard-widget-card tone-${card.tone}`} key={card.label} style={{ animationDelay: `${index * 90}ms` }}>
              <div className="dashboard-widget-topline">
                <span className="dashboard-widget-icon" aria-hidden="true">{card.icon}</span>
                <span className="dashboard-widget-label">{card.label}</span>
              </div>
              <div className="dashboard-widget-value">
                {loading && !isStringValue ? (
                  <span className="muted">Loading...</span>
                ) : isStringValue ? (
                  <span>{card.value}</span>
                ) : (
                  <AnimatedCounter value={card.value} formatter={card.formatter} duration={1100 + index * 120} />
                )}
              </div>
              <p className="dashboard-widget-note">{card.note}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
