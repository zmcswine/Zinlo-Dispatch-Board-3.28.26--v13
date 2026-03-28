export const pageHelp = {
  '/dashboard': {
    title: 'Dashboard help',
    summary: 'Use the dashboard to monitor tenant performance, KPI tiles, profitability, and operational health at a glance.',
    quickActions: [
      'Review KPI cards for revenue, fuel cost, margin, and total loads.',
      'Use the dashboard before assigning loads so you understand current capacity.',
      'Check the operations snapshot for high-level next actions.'
    ],
    tips: [
      'Admins and dispatchers should review the dashboard at the start of each shift.',
      'Drivers can confirm current assignment details and overall load status here.'
    ]
  },
  '/dispatch': {
    title: 'Dispatch board help',
    summary: 'Create and manage loads, capture broker contacts, calculate mileage, and keep operational records clean for downstream billing and notifications.',
    quickActions: [
      'Create a load with broker email and broker cell phone so pickup and delivery notices can send automatically.',
      'Use route calculation to populate O-DH, loaded miles, and D-DH before saving.',
      'Confirm assigned driver, trailer, dates, and commodity before dispatching.'
    ],
    tips: [
      'Save clean broker contact data because the driver workflow depends on it for notifications.',
      'Use auto-route mode for faster, more accurate mileage estimates.'
    ]
  },
  '/driver': {
    title: 'Driver workflow help',
    summary: 'Drivers complete proof of pickup and proof of delivery from this screen. Each step stores documents and triggers broker notifications.',
    quickActions: [
      'Pickup requires the shipper contact name, trailer photo, BOL photo, and pickup notes.',
      'Delivery requires the receiver full name, signed POD photo, and delivery notes.',
      'Review the activity log after submission to verify email and SMS results.'
    ],
    tips: [
      'Use clear photos with all pages visible before submitting.',
      'Record damage or exceptions in the notes field so dispatch has an audit trail.'
    ]
  },
  '/analytics': {
    title: 'Analytics help',
    summary: 'Analytics gives each tenant executive visibility into load status, monthly revenue, top drivers, and broker concentration.',
    quickActions: [
      'Use tenant KPI tiles for leadership reporting.',
      'Review monthly revenue and broker concentration before planning capacity.',
      'Export CSV or PDF when you need external reporting.'
    ],
    tips: [
      'The data shown is scoped to the active tenant only.',
      'Weekly analytics emails can supplement manual exports.'
    ]
  },
  '/admin': {
    title: 'Admin panel help',
    summary: 'Admins manage role-based access, company assignment, and the user profile data that powers permissions throughout the app.',
    quickActions: [
      'Create or update the Firestore profile after the user exists in Firebase Authentication.',
      'Assign the correct company so tenant scoping works everywhere else.',
      'Use the role access map to confirm what each role should be able to see.'
    ],
    tips: [
      'Drivers need truck and trailer data populated for the driver workflow view.',
      'Use the refresh button after creating users outside the app.'
    ]
  }
}

export const roleChecklists = {
  admin: [
    'Review tenant dashboard KPIs',
    'Create or update user profiles',
    'Confirm company assignment and role access',
    'Review analytics and export reports'
  ],
  dispatcher: [
    'Create a new load with broker contacts',
    'Assign a driver and verify route data',
    'Monitor driver proof uploads and notifications',
    'Review analytics and profitability'
  ],
  driver: [
    'Select the active load',
    'Upload trailer and BOL photos at pickup',
    'Enter shipper and receiver full names',
    'Upload signed POD at delivery'
  ]
}

export const walkthroughs = {
  admin: [
    {
      id: 'admin-dashboard',
      route: '/dashboard',
      selector: '#dashboard-kpis',
      title: 'Start with operational KPIs',
      description: 'Review revenue, fuel cost, total loads, and profitability before managing users or dispatching loads.'
    },
    {
      id: 'admin-analytics',
      route: '/analytics',
      selector: '#analytics-kpi-grid',
      title: 'Move into executive analytics',
      description: 'Use analytics for trend review, broker concentration, and driver performance by tenant.'
    },
    {
      id: 'admin-user-form',
      route: '/admin',
      selector: '#admin-user-form',
      title: 'Manage users and access',
      description: 'Create or update each Firestore profile and place the user in the correct company workspace.'
    },
    {
      id: 'admin-access-map',
      route: '/admin',
      selector: '#admin-access-map',
      title: 'Confirm role access',
      description: 'Use this access map to verify what admins, dispatchers, and drivers can do inside the platform.'
    }
  ],
  dispatcher: [
    {
      id: 'dispatcher-kpis',
      route: '/dashboard',
      selector: '#dashboard-kpis',
      title: 'Check the board first',
      description: 'Start by reviewing live operational KPIs and active tenant information.'
    },
    {
      id: 'dispatcher-load-form',
      route: '/dispatch',
      selector: '#dispatch-load-form-card',
      title: 'Create the load',
      description: 'Enter broker contact data, route details, assigned driver, and financial values before saving.'
    },
    {
      id: 'dispatcher-save',
      route: '/dispatch',
      selector: '#dispatch-save-load-btn',
      title: 'Save and publish the load',
      description: 'Saving makes the load available downstream for driver workflow, analytics, and notifications.'
    },
    {
      id: 'dispatcher-analytics',
      route: '/analytics',
      selector: '#analytics-status-card',
      title: 'Review live analytics',
      description: 'Monitor status distribution and monthly revenue after loads are moving.'
    }
  ],
  driver: [
    {
      id: 'driver-active-load',
      route: '/driver',
      selector: '#driver-active-load-card',
      title: 'Select the correct load',
      description: 'Choose the active assignment before uploading any pickup or delivery proof.'
    },
    {
      id: 'driver-pickup',
      route: '/driver',
      selector: '#driver-pickup-form',
      title: 'Complete pickup proof',
      description: 'Upload the load-on-trailer photo and BOL photo, then enter the shipper contact name and pickup notes.'
    },
    {
      id: 'driver-delivery',
      route: '/driver',
      selector: '#driver-delivery-form',
      title: 'Complete delivery proof',
      description: 'Upload the signed POD, enter the receiver full name, and add any delivery notes before submitting.'
    },
    {
      id: 'driver-activity',
      route: '/driver',
      selector: '#driver-activity-log',
      title: 'Verify notification results',
      description: 'Check the saved activity log to confirm broker email and SMS processing results.'
    }
  ]
}
