import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../AuthContext'
import { useTenant } from '../TenantContext'
import { useTheme } from '../ThemeContext'
import { baseLoads, calculateLoadMetrics, formatCurrency } from '../data/dispatchData'
import HelpSystem from './HelpSystem'
import { useHelp } from '../help/HelpContext'

function NavItem({ to, children, onNavigate }) {
  const location = useLocation()
  const active = location.pathname === to
  return (
    <Link to={to} className={active ? 'active' : ''} onClick={onNavigate}>
      {children}
    </Link>
  )
}

function BusinessInfo() {
  return (
    <div className="business-info">
      <div>📞 (404) 330-9055</div>
      <div>📠 (404) 407-5927</div>
      <div>✉️ dispatch@zinfinitelogistics.com</div>
      <div>🌐 www.zinfinitelogistics.com</div>
      <div>📍 1870 The Exchange SE, Suite 200, Atlanta, GA 30339</div>
    </div>
  )
}

export default function Layout({ children }) {
  const { profile, logout } = useAuth()
  const { activeCompany, companies, canSwitchCompanies, switchCompany, currentCompanyId } = useTenant()
  const { theme, toggleTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const { startWalkthrough, toggleOpen } = useHelp()
  const isAdmin = profile?.role === 'admin'
  const isDispatcher = profile?.role === 'dispatcher'
  const canOperate = isAdmin || isDispatcher

  const closeMenu = () => setMenuOpen(false)
  const fuelLoad = calculateLoadMetrics(baseLoads[0] || {})

  return (
    <div className={`app-shell ${menuOpen ? 'menu-open' : ''}`}>
      <button
        className="mobile-menu-btn"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div>
          <div className="brand-panel">
  <div className="brand-row brand-row-stacked">
    <div className="logo-surface logo-surface-sidebar">
      <img src="/images/zinfinite-logo.png" alt="Zinfinite Logistics LLC logo" className="brand-logo" />
    </div>
    <div className="brand-copy brand-copy-centered">
      <div className="brand-title">Zinfinite Logistics LLC</div>
      <div className="brand-subtitle">Dispatch Command Center</div>
      <div className="brand-tagline">Providing business solutions for companies</div>
    </div>
  </div>
</div>

<div className="profile-chip">
            <span className={`role-badge role-${profile?.role}`}>{profile?.role || 'user'}</span>
            <strong>{profile?.name || profile?.email || 'Team Member'}</strong>
          </div>

          <div className="profile-chip tenant-chip">
            <span className="label">Active Tenant</span>
            <strong>{activeCompany?.name || 'Default tenant'}</strong>
            <p className="muted no-margin">Workspace: {currentCompanyId}</p>
            {canSwitchCompanies && (
              <select value={currentCompanyId} onChange={(e) => switchCompany(e.target.value)}>
                {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
              </select>
            )}
          </div>

          <nav className="nav-links">
            <NavItem to="/dashboard" onNavigate={closeMenu}>Dashboard</NavItem>
            {canOperate && <NavItem to="/dispatch" onNavigate={closeMenu}>Dispatch Board</NavItem>}
            {canOperate && <NavItem to="/tracking" onNavigate={closeMenu}>GPS Tracking</NavItem>}
            {canOperate && <NavItem to="/check-calls" onNavigate={closeMenu}>Check Calls</NavItem>}
            {canOperate && <NavItem to="/documents" onNavigate={closeMenu}>BOL / POD</NavItem>}
            {canOperate && <NavItem to="/integrations" onNavigate={closeMenu}>Broker Integrations</NavItem>}
            {canOperate && <NavItem to="/finance" onNavigate={closeMenu}>Finance</NavItem>}
            {canOperate && <NavItem to="/analytics" onNavigate={closeMenu}>Analytics</NavItem>}
            {canOperate && <NavItem to="/contacts" onNavigate={closeMenu}>Preferred Contacts</NavItem>}
            {canOperate && <NavItem to="/carriers" onNavigate={closeMenu}>Carrier Profiles</NavItem>}
            {canOperate && <NavItem to="/marketplace" onNavigate={closeMenu}>Marketplace</NavItem>}
            {canOperate && <NavItem to="/load-board" onNavigate={closeMenu}>Load Board</NavItem>}
            {canOperate && <NavItem to="/carrier-network" onNavigate={closeMenu}>Carrier Network</NavItem>}
            <NavItem to="/platform-value" onNavigate={closeMenu}>Platform Value</NavItem>
            <NavItem to="/driver" onNavigate={closeMenu}>Driver View</NavItem>
            {isAdmin && <NavItem to="/admin" onNavigate={closeMenu}>Admin Panel</NavItem>}
          </nav>
        </div>

        <div className="sidebar-actions">
          <BusinessInfo />
          <button className="ghost-btn" onClick={toggleOpen}>Open Help Center</button>
          <button className="ghost-btn" onClick={startWalkthrough}>Restart Training</button>
          <button className="ghost-btn" onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </button>
          <button className="logout-btn" onClick={logout}>Sign Out</button>
        </div>
      </aside>

      {menuOpen && <button className="mobile-overlay" onClick={closeMenu} aria-label="Close navigation overlay" />}

      <main className="main-content">
        <HelpSystem />
        <div className="top-brand-banner glass-banner">
          <div className="logo-surface logo-surface-banner">
            <img src="/images/zinfinite-logo.png" alt="Zinfinite Logistics LLC logo" className="top-banner-logo" />
          </div>
          <div className="top-banner-copy">
            <h1 className="top-banner-title">Zinfinite Logistics Dispatch Board</h1>
            <p className="muted top-banner-subtitle">
              {activeCompany?.dispatchEmail || 'dispatch@zinfinitelogistics.com'} · www.zinfinitelogistics.com · (404) 330-9055
            </p>
          </div>
          <div className="fuel-widget">
            <span className="fuel-widget-label">Current EIA Diesel Price</span>
            <strong>{formatCurrency(fuelLoad.dieselPricePerGallon)}</strong>
            <span className="fuel-widget-meta">Region: {fuelLoad.pickupDieselRegion}</span>
            <span className="fuel-widget-meta">Pickup Week: {fuelLoad.dieselWeeklyDate}</span>
          </div>
        </div>
        {children}
      </main>
    </div>
  )
}
