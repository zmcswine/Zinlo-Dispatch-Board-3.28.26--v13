import Layout from '../components/Layout'
import { useAuth } from '../AuthContext'

const includedItems = [
  'Real-time dispatch board for managing all loads in one place',
  'Driver workflow automation from pickup through delivery',
  'BOL, POD, and trailer photo capture inside the app',
  'Automatic broker notifications by email and SMS',
  'Advanced analytics dashboard with tenant-scoped reporting',
  'CSV and PDF analytics export for operations and finance',
  'Scheduled weekly analytics email reports',
  'Broker and client portal with shipment history and downloads',
  'Multi-tenant company separation with enterprise-grade data security',
  'Secure document storage for load paperwork and proof photos',
  'In-app onboarding, walkthroughs, and help center support',
  'Workflow automation designed for dispatch, compliance, and communication',
]

const valueByRole = {
  admin: {
    title: 'Admin / Owner Value',
    subtitle: 'Run the business with real visibility, tighter control, and cleaner reporting.',
    points: [
      'See revenue, margins, delivery performance, and load activity in one dashboard.',
      'Manage multiple companies, teams, and permissions from a single platform.',
      'Reduce manual reporting with scheduled weekly analytics emails and instant exports.',
      'Keep company data isolated with tenant-scoped access and document security rules.',
      'Make faster decisions using real-time KPIs instead of waiting on spreadsheets or phone calls.',
      'Scale from a small operation to an enterprise-ready SaaS workflow without switching systems.',
    ],
  },
  dispatcher: {
    title: 'Dispatcher Value',
    subtitle: 'Coordinate loads faster with fewer missed steps and less back-and-forth.',
    points: [
      'Assign loads quickly and track each shipment from pickup to delivery.',
      'Keep BOLs, PODs, and trailer photos connected directly to the load record.',
      'Stop chasing brokers with manual updates because the system sends pickup and delivery notifications automatically.',
      'Reduce mistakes through structured workflows that require the right proof at the right time.',
      'Stay organized with one shared workspace for dispatching, paperwork, communication, and load status.',
      'Spend less time on repetitive admin work and more time moving freight efficiently.',
    ],
  },
  driver: {
    title: 'Driver Value',
    subtitle: 'Give drivers a simple, guided workflow that protects them and speeds up documentation.',
    points: [
      'Follow clear pickup and delivery steps inside one mobile-friendly workflow.',
      'Upload trailer photos, BOLs, and PODs right from the app instead of texting or emailing paperwork later.',
      'Capture shipper and receiver names plus notes to document issues, damage, or special delivery details.',
      'Automatically update dispatch and brokers without constant phone calls.',
      'Protect the driver with documented proof of condition and signed delivery records.',
      'Reduce stress by knowing exactly what must be done before a load can move to the next stage.',
    ],
  },
  broker: {
    title: 'Broker / Client Value',
    subtitle: 'Create a more professional customer experience with transparency built in.',
    points: [
      'Receive automatic pickup and delivery updates without having to call for status.',
      'Get proof documents faster, including BOL, POD, and trailer/load photos.',
      'Use the portal to review shipment history and download records when needed.',
      'Gain confidence through consistent communication and documented milestones.',
      'Reduce friction, missed emails, and uncertainty during active shipments.',
      'Work with a carrier that looks and operates like an enterprise logistics company.',
    ],
  },
}

const platformBenefits = [
  {
    title: 'Efficiency',
    points: [
      'Cuts manual dispatch work and reduces repetitive follow-up.',
      'Speeds up communication between admins, dispatchers, drivers, and brokers.',
      'Keeps everything tied to the load so teams spend less time searching for information.',
    ],
  },
  {
    title: 'Automation',
    points: [
      'Automates pickup and delivery notifications.',
      'Automates weekly analytics reporting for stakeholders.',
      'Automates workflow progression through required proof and status steps.',
    ],
  },
  {
    title: 'Visibility',
    points: [
      'Shows real-time load status and performance metrics in one place.',
      'Creates one source of truth for documents, notes, and milestones.',
      'Makes it easier to spot delays, trends, and profit opportunities early.',
    ],
  },
  {
    title: 'Security & Scale',
    points: [
      'Locks data and files by company so teams only access their own information.',
      'Supports multiple tenants, multiple users, and growth across operations.',
      'Gives the business a true SaaS foundation instead of a patchwork of tools.',
    ],
  },
]

function BulletList({ items }) {
  return (
    <ul className="benefit-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export default function ValuePage() {
  const { profile } = useAuth()
  const roleKey = ['admin', 'dispatcher', 'driver'].includes(profile?.role) ? profile.role : 'broker'
  const featured = valueByRole[roleKey]

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Why Teams Use Zinfinite</h1>
          <p className="muted">
            A clear view of what is included, who benefits, and why this platform creates enterprise-level value.
          </p>
        </div>
      </div>

      <section className="card feature-hero-card top-space-sm" id="value-overview">
        <span className="eyebrow">Platform value</span>
        <h2>Dispatch, proof of work, customer communication, and analytics in one system.</h2>
        <p className="muted no-margin">
          Zinfinite is designed to replace scattered spreadsheets, disconnected paperwork, manual updates, and reactive dispatching
          with one professional operating system for logistics teams.
        </p>
      </section>

      <section className="top-space">
        <div className="section-heading-row">
          <div>
            <h2>What’s included</h2>
            <p className="muted">Everything your operation needs to dispatch, document, communicate, and report more professionally.</p>
          </div>
        </div>
        <div className="card">
          <BulletList items={includedItems} />
        </div>
      </section>

      <section className="top-space">
        <div className="section-heading-row">
          <div>
            <h2>Featured value for your role</h2>
            <p className="muted">This section adapts to the signed-in user role.</p>
          </div>
        </div>
        <div className="card role-value-card role-value-highlight">
          <div className="role-value-header">
            <span className={`role-badge role-${profile?.role || 'broker'}`}>{profile?.role || 'broker/client'}</span>
            <h3>{featured.title}</h3>
          </div>
          <p className="muted">{featured.subtitle}</p>
          <BulletList items={featured.points} />
        </div>
      </section>

      <section className="top-space">
        <div className="section-heading-row">
          <div>
            <h2>Value by user type</h2>
            <p className="muted">Use these sections in onboarding, sales conversations, and internal training.</p>
          </div>
        </div>
        <div className="card-grid role-value-grid">
          {Object.entries(valueByRole).map(([key, role]) => (
            <div className="card role-value-card" key={key}>
              <div className="role-value-header">
                <span className={`role-badge role-${key === 'broker' ? 'dispatcher' : key}`}>{key === 'broker' ? 'broker/client' : key}</span>
                <h3>{role.title}</h3>
              </div>
              <p className="muted">{role.subtitle}</p>
              <BulletList items={role.points} />
            </div>
          ))}
        </div>
      </section>

      <section className="top-space bottom-space">
        <div className="section-heading-row">
          <div>
            <h2>Why this platform matters</h2>
            <p className="muted">The business case for using Zinfinite across the operation.</p>
          </div>
        </div>
        <div className="card-grid benefit-pillars-grid">
          {platformBenefits.map((benefit) => (
            <div className="card benefit-pillar-card" key={benefit.title}>
              <h3>{benefit.title}</h3>
              <BulletList items={benefit.points} />
            </div>
          ))}
        </div>
      </section>
    </Layout>
  )
}
