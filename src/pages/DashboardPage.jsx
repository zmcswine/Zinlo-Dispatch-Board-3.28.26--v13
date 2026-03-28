import { useEffect, useMemo, useState } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../AuthContext'
import { calculateLoadMetrics, summarizeLoads, formatCurrency, formatPercent } from '../data/dispatchData'
import { fetchLiveLoads } from '../liveData'
import { firebaseEnabled } from '../firebase'
import { useTenant } from '../TenantContext'
import KpiWidgets from '../components/value/KpiWidgets'
import ValueWidgets from '../components/value/ValueWidgets'

export default function DashboardPage() {
  const { profile } = useAuth()
  const { activeCompany, currentCompanyId } = useTenant()
  const isDriver = profile?.role === 'driver'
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
        if (active) setMessage('Could not load Firestore loads. Showing fallback data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [currentCompanyId])

  const calculatedLoads = useMemo(() => loads.map(calculateLoadMetrics), [loads])
  const summary = useMemo(() => summarizeLoads(loads), [loads])

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Operations Dashboard</h1>
          <p className="muted">Welcome back, {profile?.name || profile?.email || 'team member'}. Active tenant: {activeCompany?.name || 'Default tenant'}.</p>
        </div>
      </div>

      <div className="card info-card top-space-sm">
        <strong>{firebaseEnabled ? 'Live Firestore mode' : 'Demo mode'}</strong>
        <p className="muted no-margin">
          {firebaseEnabled
            ? 'Dashboard KPIs are reading from the Firestore loads collection.'
            : 'Dashboard KPIs are reading from local browser loads until Firebase is connected.'}
        </p>
      </div>

      {message && <div className="card top-space-sm"><p className="muted no-margin">{message}</p></div>}

      <KpiWidgets
        isDriver={isDriver}
        profile={profile}
        summary={summary}
        loads={calculatedLoads}
        loading={loading}
      />

      <div className="dashboard-widget-grid top-space">
        <div className="dashboard-widget-card tone-operations">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">⛽</span>
            <span className="dashboard-widget-label">Total Gallons</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.totalGallons.toFixed(1)}</div>
          <p className="dashboard-widget-note">Estimated gallons based on route miles, MPG, and current EIA diesel assumptions.</p>
        </div>
        <div className="dashboard-widget-card tone-profit">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">🛢️</span>
            <span className="dashboard-widget-label">Avg Diesel Price</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : formatCurrency(summary.averageDieselPrice)}</div>
          <p className="dashboard-widget-note">Blended cost from the active tenant’s pickup regions using the latest weekly rate table.</p>
        </div>
        <div className="dashboard-widget-card tone-revenue">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">📏</span>
            <span className="dashboard-widget-label">Avg CPM Loaded</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.averageCpmLoaded.toFixed(2)}</div>
          <p className="dashboard-widget-note">Loaded-mile rate view for pricing discipline and broker negotiations.</p>
        </div>
        <div className="dashboard-widget-card tone-automation">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">🧮</span>
            <span className="dashboard-widget-label">Avg CPM w/ DH</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.averageCpmWithDh.toFixed(2)}</div>
          <p className="dashboard-widget-note">All-mile view that includes deadhead, giving a more realistic profitability picture.</p>
        </div>
      </div>

      <div className="dashboard-widget-grid top-space">
        <div className="dashboard-widget-card tone-operations">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">📦</span>
            <span className="dashboard-widget-label">Total Loads</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.totalLoads}</div>
          <p className="dashboard-widget-note">The number of active tenant loads powering analytics and workflow tasks.</p>
        </div>
        <div className="dashboard-widget-card tone-profit">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">🛣️</span>
            <span className="dashboard-widget-label">Total All Miles</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.totalAllMiles}</div>
          <p className="dashboard-widget-note">Loaded miles plus deadhead, useful for fuel, pay, and profitability planning.</p>
        </div>
        <div className="dashboard-widget-card tone-automation">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">🧾</span>
            <span className="dashboard-widget-label">Ready to Factor</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : summary.readyToFactor}</div>
          <p className="dashboard-widget-note">Loads staged for factoring once proof and financial workflow steps are complete.</p>
        </div>
        <div className="dashboard-widget-card tone-revenue">
          <div className="dashboard-widget-topline">
            <span className="dashboard-widget-icon" aria-hidden="true">🏁</span>
            <span className="dashboard-widget-label">Avg Margin</span>
          </div>
          <div className="dashboard-widget-value">{loading ? 'Loading...' : formatPercent(summary.averageMargin)}</div>
          <p className="dashboard-widget-note">Margin performance helps owners, dispatchers, and analysts spot pricing quality fast.</p>
        </div>
      </div>

      <ValueWidgets />

      <div className="card-grid top-space" id="dashboard-value-brief">
        <div className="card wide-card value-summary-card">
          <span className="eyebrow">Why teams use Zinfinite</span>
          <h3>Built to save time, tighten communication, and professionalize the operation.</h3>
          <ul className="benefit-list compact-benefit-list">
            <li>Dispatch, driver proof, broker updates, and analytics all live in one system.</li>
            <li>Drivers upload BOL, POD, and trailer photos directly inside the workflow.</li>
            <li>Brokers receive automatic pickup and delivery communication with proof attached.</li>
            <li>Admins get export-ready analytics, weekly reports, and company-level security.</li>
          </ul>
          <a className="inline-link-btn" href="/platform-value">Open full value overview</a>
        </div>
      </div>

      <div className="card-grid single-gap top-space">
        <div className="card wide-card" id="dashboard-snapshot">
          <h3>{isDriver ? 'Driver Snapshot' : 'Operations Snapshot'}</h3>
          <p>
            {isDriver
              ? 'Drivers can view assigned load details, stop sequence, delivery windows, uploaded paperwork expectations, and dispatch check call requirements.'
              : 'Dispatchers and admins can monitor GPS tracking, check calls, BOL/POD uploads, broker integrations, invoicing, EIA-based weekly diesel fuel estimating, profitability, and factoring readiness in one shared workspace powered by live Firestore load data.'}
          </p>
        </div>
      </div>
    </Layout>
  )
}
