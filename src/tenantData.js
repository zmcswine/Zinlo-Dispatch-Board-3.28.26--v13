
export const demoCompanies = [
  {
    id: 'zinfinite-logistics',
    name: 'Zinfinite Logistics LLC',
    plan: 'Enterprise',
    status: 'Active',
    dispatchEmail: 'dispatch@zinfinitelogistics.com',
    primaryColor: '#58C162',
  },
  {
    id: 'southeast-freight',
    name: 'Southeast Freight Partners',
    plan: 'Professional',
    status: 'Trial',
    dispatchEmail: 'ops@southeastfreight.example',
    primaryColor: '#58C162',
  },
]

const DEFAULT_COMPANY_ID = demoCompanies[0].id

export function normalizeCompanyId(value) {
  const text = String(value || '').trim().toLowerCase()
  return text.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || DEFAULT_COMPANY_ID
}

export function getDefaultCompanyId() {
  return DEFAULT_COMPANY_ID
}

export function filterLoadsByCompany(loads = [], companyId) {
  const target = normalizeCompanyId(companyId || DEFAULT_COMPANY_ID)
  return loads.filter((load) => normalizeCompanyId(load.companyId || DEFAULT_COMPANY_ID) === target)
}

function monthLabel(dateLike) {
  const date = dateLike ? new Date(dateLike) : null
  if (!date || Number.isNaN(date.getTime())) return 'Unscheduled'
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export function buildAnalytics(loads = []) {
  const safeLoads = Array.isArray(loads) ? loads : []
  const byStatus = {}
  const monthly = {}
  const byDriver = {}
  const byBroker = {}

  for (const load of safeLoads) {
    const status = load.status || 'Unknown'
    const month = monthLabel(load.pickupDate || load.deliveryDate)
    const driver = load.driver || 'Unassigned'
    const broker = load.broker || 'Unknown'

    byStatus[status] = (byStatus[status] || 0) + 1
    monthly[month] = monthly[month] || { month, loads: 0, revenue: 0, profit: 0, delivered: 0 }
    monthly[month].loads += 1
    monthly[month].revenue += Number(load.rate || 0)
    monthly[month].profit += Number(load.grossProfit || 0)
    monthly[month].delivered += status === 'Delivered' ? 1 : 0

    byDriver[driver] = byDriver[driver] || { name: driver, loads: 0, revenue: 0, profit: 0, onTime: 0 }
    byDriver[driver].loads += 1
    byDriver[driver].revenue += Number(load.rate || 0)
    byDriver[driver].profit += Number(load.grossProfit || 0)
    byDriver[driver].onTime += status === 'Delivered' ? 1 : 0

    byBroker[broker] = byBroker[broker] || { name: broker, loads: 0, revenue: 0 }
    byBroker[broker].loads += 1
    byBroker[broker].revenue += Number(load.rate || 0)
  }

  return {
    statusSeries: Object.entries(byStatus).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value),
    monthlySeries: Object.values(monthly),
    driverSeries: Object.values(byDriver).sort((a, b) => b.revenue - a.revenue),
    brokerSeries: Object.values(byBroker).sort((a, b) => b.revenue - a.revenue),
  }
}
