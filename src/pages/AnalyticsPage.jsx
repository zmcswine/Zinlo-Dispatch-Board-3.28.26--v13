
import { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout'
import { calculateLoadMetrics, formatCurrency, formatPercent, summarizeLoads } from '../data/dispatchData'
import { fetchLiveLoads } from '../liveData'
import { buildAnalytics } from '../tenantData'
import { useTenant } from '../TenantContext'

function MetricBar({ label, value, max, helper }) {
  const width = max > 0 ? Math.max(8, Math.round((value / max) * 100)) : 0
  return (
    <div className="metric-bar-row">
      <div className="metric-bar-top">
        <strong>{label}</strong>
        <span>{helper}</span>
      </div>
      <div className="metric-bar-track"><span style={{ width: `${width}%` }} /></div>
    </div>
  )
}

export default function AnalyticsPage() {
  const { activeCompany, currentCompanyId } = useTenant()
  const [loads, setLoads] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    async function loadData() {
      try {
        const items = await fetchLiveLoads(currentCompanyId)
        if (active) setLoads(items)
      } catch {
        if (active) setMessage('Could not load tenant analytics data. Showing available scoped data only.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadData()
    return () => { active = false }
  }, [currentCompanyId])

  const calculatedLoads = useMemo(() => loads.map(calculateLoadMetrics), [loads])
  const summary = useMemo(() => summarizeLoads(calculatedLoads), [calculatedLoads])
  const analytics = useMemo(() => buildAnalytics(calculatedLoads), [calculatedLoads])
  const maxStatus = Math.max(...analytics.statusSeries.map((item) => item.value), 0)
  const maxDriverRevenue = Math.max(...analytics.driverSeries.map((item) => item.revenue), 0)
  const maxBrokerRevenue = Math.max(...analytics.brokerSeries.map((item) => item.revenue), 0)

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Enterprise Analytics</h1>
          <p className="muted">Multi-tenant KPI reporting for {activeCompany?.name || 'your company'} with executive-level performance visibility.</p>
        </div>
      </div>

      {message && <div className="card top-space-sm"><p className="muted no-margin">{message}</p></div>}

      <div className="card-grid top-space-sm" id="analytics-kpi-grid">
        <div className="card"><h3>Tenant</h3><p>{activeCompany?.name || 'Default tenant'}</p></div>
        <div className="card"><h3>Active Plan</h3><p>{activeCompany?.plan || 'Enterprise'}</p></div>
        <div className="card"><h3>Total Revenue</h3><p>{loading ? 'Loading...' : formatCurrency(summary.totalRate)}</p></div>
        <div className="card"><h3>Avg Margin</h3><p>{loading ? 'Loading...' : formatPercent(summary.averageMargin)}</p></div>
      </div>

      <div className="card-grid two-col top-space">
        <div className="card analytics-card" id="analytics-status-card">
          <div className="section-title-row"><h3>Load Status Distribution</h3><span className="muted">Tenant-scoped live board</span></div>
          <div className="analytics-stack top-space-sm">
            {analytics.statusSeries.length ? analytics.statusSeries.map((item) => (
              <MetricBar key={item.label} label={item.label} value={item.value} max={maxStatus} helper={`${item.value} loads`} />
            )) : <p className="muted no-margin">No status data yet.</p>}
          </div>
        </div>

        <div className="card analytics-card">
          <div className="section-title-row"><h3>Monthly Revenue</h3><span className="muted">Operations trend</span></div>
          <div className="mini-grid top-space-sm analytics-mini-grid">
            {analytics.monthlySeries.length ? analytics.monthlySeries.map((item) => (
              <div key={item.month} className="metric-tile">
                <span className="label">{item.month}</span>
                <strong>{formatCurrency(item.revenue)}</strong>
                <p className="muted no-margin">{item.loads} loads · Profit {formatCurrency(item.profit)}</p>
              </div>
            )) : <p className="muted no-margin">No monthly trend yet.</p>}
          </div>
        </div>
      </div>

      <div className="card-grid two-col top-space">
        <div className="card analytics-card">
          <div className="section-title-row"><h3>Top Drivers</h3><span className="muted">By revenue handled</span></div>
          <div className="analytics-stack top-space-sm">
            {analytics.driverSeries.slice(0, 5).map((item) => (
              <MetricBar key={item.name} label={item.name} value={item.revenue} max={maxDriverRevenue} helper={`${item.loads} loads · Profit ${formatCurrency(item.profit)}`} />
            ))}
          </div>
        </div>
        <div className="card analytics-card">
          <div className="section-title-row"><h3>Top Brokers</h3><span className="muted">Revenue concentration</span></div>
          <div className="analytics-stack top-space-sm">
            {analytics.brokerSeries.slice(0, 5).map((item) => (
              <MetricBar key={item.name} label={item.name} value={item.revenue} max={maxBrokerRevenue} helper={`${item.loads} loads · ${formatCurrency(item.revenue)}`} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
