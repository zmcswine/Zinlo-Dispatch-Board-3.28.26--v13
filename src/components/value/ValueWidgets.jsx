const valueWidgets = [
  {
    icon: '🧩',
    title: 'What’s included',
    value: '12 core modules',
    detail: 'Dispatch, driver proof, broker portal, analytics, exports, weekly reporting, onboarding, and more.',
  },
  {
    icon: '👥',
    title: 'User groups served',
    value: '4 primary roles',
    detail: 'Admins, dispatchers, drivers, and brokers/clients each get a clearer workflow and better visibility.',
  },
  {
    icon: '🔔',
    title: 'Automated touchpoints',
    value: 'Pickup + delivery + weekly reports',
    detail: 'The platform sends the updates teams usually chase manually by phone, text, or email.',
  },
  {
    icon: '🏢',
    title: 'Enterprise edge',
    value: 'Multi-tenant + secure',
    detail: 'Company-scoped data, secure document storage, analytics exports, and workflow accountability.',
  },
]

export default function ValueWidgets() {
  return (
    <section className="dashboard-value-widget-section top-space" id="dashboard-value-widgets">
      <div className="section-heading-row">
        <div>
          <h2>Why the platform stands out</h2>
          <p className="muted">Quick dashboard widgets that explain the business value behind the workflow.</p>
        </div>
      </div>

      <div className="dashboard-widget-grid compact-grid">
        {valueWidgets.map((widget, index) => (
          <article className="dashboard-widget-card value-widget-card" key={widget.title} style={{ animationDelay: `${index * 100}ms` }}>
            <div className="dashboard-widget-topline">
              <span className="dashboard-widget-icon" aria-hidden="true">{widget.icon}</span>
              <span className="dashboard-widget-label">{widget.title}</span>
            </div>
            <div className="dashboard-widget-value dashboard-widget-value-small">{widget.value}</div>
            <p className="dashboard-widget-note">{widget.detail}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
