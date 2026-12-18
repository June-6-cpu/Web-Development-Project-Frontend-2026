import { useState } from 'react'
import './App.css'

const Icon = ({ name, size = 20 }) => {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
    bag: <><path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    store: <><path d="M3 9l2-6h14l2 6"/><path d="M5 13v8h14v-8M9 21v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>,
    wallet: <><path d="M3 6h16a2 2 0 0 1 2 2v11H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14"/><path d="M16 11h5v4h-5a2 2 0 0 1 0-4Z"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56V20h-2v-.48A1.7 1.7 0 0 0 12.36 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.4 15a1.7 1.7 0 0 0-1.56-1.04H7.4v-2h.44A1.7 1.7 0 0 0 9.4 10.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06L10.42 7.54l.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 13.4 6.38V6h2v.38A1.7 1.7 0 0 0 16.44 8a1.7 1.7 0 0 0 1.88-.34l.06-.06 1.42 1.42-.06.06a1.7 1.7 0 0 0-.34 1.88 1.7 1.7 0 0 0 1.56 1.04h.44v2h-.44A1.7 1.7 0 0 0 19.4 15Z"/></>,
    help: <><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 1 1 5.83 1c0 2-3 2-3 4M12 17h.01"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  }

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

const adminStats = [
  { label: 'Total revenue', value: '$84,320', change: '+12.5%', icon: 'wallet', tone: 'green' },
  { label: 'Total orders', value: '12,842', change: '+8.2%', icon: 'bag', tone: 'orange' },
  { label: 'Active users', value: '24,580', change: '+5.7%', icon: 'users', tone: 'blue' },
  { label: 'Restaurants', value: '1,248', change: '+3.1%', icon: 'store', tone: 'purple' },
]

const ownerStats = [
  { label: 'Restaurant revenue', value: '$18,640', change: '+14.8%', icon: 'wallet', tone: 'green' },
  { label: 'Orders received', value: '2,184', change: '+9.4%', icon: 'bag', tone: 'orange' },
  { label: 'Active customers', value: '1,756', change: '+6.2%', icon: 'users', tone: 'blue' },
  { label: 'Avg. order value', value: '$34.20', change: '+2.8%', icon: 'store', tone: 'purple' },
]

const orders = [
  { id: '#ORD-7842', customer: 'Emma Wilson', restaurant: 'Bella Italia', items: 4, total: '$86.40', status: 'Delivered', initials: 'EW', color: 'pink' },
  { id: '#ORD-7841', customer: 'James Carter', restaurant: 'Sushi House', items: 3, total: '$64.20', status: 'Preparing', initials: 'JC', color: 'blue' },
  { id: '#ORD-7840', customer: 'Olivia Martin', restaurant: 'Burger Hub', items: 5, total: '$92.10', status: 'On the way', initials: 'OM', color: 'yellow' },
  { id: '#ORD-7839', customer: 'Noah Davis', restaurant: 'Green Bowl', items: 2, total: '$38.80', status: 'Delivered', initials: 'ND', color: 'green' },
]

function RevenueChart({ owner = false }) {
  const adminPoints = '0,168 54,149 108,158 162,118 216,127 270,91 324,104 378,72 432,82 486,44 540,58 594,20'
  const ownerPoints = '0,172 54,151 108,162 162,132 216,140 270,105 324,119 378,86 432,96 486,62 540,74 594,38'
  const points = owner ? ownerPoints : adminPoints
  return (
    <div className="chart-wrap">
      <div className="chart-y"><span>$40k</span><span>$30k</span><span>$20k</span><span>$10k</span><span>$0</span></div>
      <svg className="line-chart" viewBox="0 0 594 190" preserveAspectRatio="none" role="img" aria-label="Revenue chart from January to December">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff7a59" stopOpacity=".22"/>
            <stop offset="100%" stopColor="#ff7a59" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {[25,65,105,145,185].map((y) => <line key={y} x1="0" y1={y} x2="594" y2={y} className="grid-line"/>)}
        <polygon points={`0,190 ${points} 594,190`} fill="url(#areaFill)"/>
        <polyline points={points} fill="none" stroke="#ef6a45" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        {[points.split(' ').at(-2)].map((p, i) => {
          const [cx, cy] = p.split(',')
          return <circle key={i} cx={cx} cy={cy} r="5" fill="#fff" stroke="#ef6a45" strokeWidth="3"/>
        })}
      </svg>
      <div className="chart-x"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
    </div>
  )
}

function DonutChart({ owner = false }) {
  const data = owner
    ? [{ label: 'Completed', value: 68, color: '#ef6a45' }, { label: 'Preparing', value: 19, color: '#f4b56a' }, { label: 'Cancelled', value: 13, color: '#9bc8ff' }]
    : [{ label: 'Delivered', value: 62, color: '#ef6a45' }, { label: 'In progress', value: 26, color: '#f4b56a' }, { label: 'Cancelled', value: 12, color: '#9bc8ff' }]
  return (
    <div className="donut-area">
      <div className="donut" style={{ '--p1': '62%', '--p2': '88%' }}>
        <div><strong>{owner ? '2,184' : '12.8K'}</strong><span>Orders</span></div>
      </div>
      <div className="legend">
        {data.map((item) => <div key={item.label}><span className="legend-name"><i style={{ background: item.color }}/>{item.label}</span><strong>{item.value}%</strong></div>)}
      </div>
    </div>
  )
}

function App() {
  const [role, setRole] = useState('admin')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Overview')
  const owner = role === 'owner'
  const stats = owner ? ownerStats : adminStats

  const navItems = owner
    ? [['Overview', 'grid'], ['Orders', 'bag'], ['Menu', 'store'], ['Customers', 'users'], ['Analytics', 'chart'], ['Settings', 'settings']]
    : [['Overview', 'grid'], ['Analytics', 'chart'], ['Orders', 'bag'], ['Users', 'users'], ['Restaurants', 'store'], ['Revenue', 'wallet'], ['Settings', 'settings']]

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">D</div><span>Dashboard</span></div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(([label, icon]) => (
            <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => { setActiveNav(label); setSidebarOpen(false) }}>
              <Icon name={icon}/><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><Icon name="help"/><span>Help center</span></button>
          <div className="profile">
            <div className="avatar">AM</div>
            <div><strong>{owner ? 'Marco Rossi' : 'Alex Morgan'}</strong><span>{owner ? 'Restaurant owner' : 'Administrator'}</span></div>
            <button className="profile-more" aria-label="Profile options">•••</button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Icon name="menu"/></button>
          <div className="search-box"><Icon name="search" size={18}/><input aria-label="Search" placeholder="Search anything..."/></div>
          <div className="top-actions">
            <div className="role-switch" aria-label="Dashboard role">
              <button className={!owner ? 'selected' : ''} onClick={() => setRole('admin')}>Admin</button>
              <button className={owner ? 'selected' : ''} onClick={() => setRole('owner')}>Owner</button>
            </div>
            <button className="icon-button" aria-label="Notifications"><Icon name="bell" size={19}/><i/></button>
          </div>
        </header>

        <div className="dashboard">
          <div className="page-heading">
            <div><p className="eyebrow">{owner ? 'RESTAURANT OVERVIEW' : 'DASHBOARD OVERVIEW'}</p><h1>{owner ? 'Good morning, Marco!' : 'Good morning, Alex!'}</h1></div>
            <button className="date-button"><span>◫</span> Dec 1 - Dec 31 <span className="chevron">⌄</span></button>
          </div>

          <section className="stats-grid" aria-label="Summary statistics">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className={`stat-icon ${stat.tone}`}><Icon name={stat.icon}/></div>
                <div className="stat-copy"><span>{stat.label}</span><strong>{stat.value}</strong></div>
                <div className="stat-change">↗ {stat.change}</div>
              </article>
            ))}
          </section>

          <section className="analytics-grid">
            <article className="card revenue-card">
              <div className="card-header"><div><h2>Revenue overview</h2><p>{owner ? 'Your restaurant revenue' : 'Total platform revenue'}</p></div><button className="select-button">Monthly <span>⌄</span></button></div>
              <div className="revenue-total"><strong>{owner ? '$18,640' : '$84,320'}</strong><span>↗ 12.5%</span></div>
              <RevenueChart owner={owner}/>
            </article>
            <article className="card order-card">
              <div className="card-header"><div><h2>Order statistics</h2><p>Order performance</p></div><button className="dots-button" aria-label="More options">•••</button></div>
              <DonutChart owner={owner}/>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="card recent-card">
              <div className="card-header"><div><h2>Recent orders</h2><p>Latest customer activity</p></div><button className="view-button">View all <span>→</span></button></div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Order</th><th>Customer</th><th>Restaurant</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>{orders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.id}</strong></td>
                      <td><div className="customer"><span className={`mini-avatar ${order.color}`}>{order.initials}</span>{order.customer}</div></td>
                      <td>{order.restaurant}</td><td>{order.items}</td><td><strong>{order.total}</strong></td>
                      <td><span className={`status ${order.status.toLowerCase().replaceAll(' ', '-')}`}>{order.status}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </article>
            <article className="card platform-card">
              <div className="card-header"><div><h2>{owner ? 'Menu performance' : 'Platform growth'}</h2><p>{owner ? 'Top selling categories' : 'Users and restaurants'}</p></div></div>
              {owner ? (
                <div className="category-list">
                  {[['Pasta', 86, '$5,240'], ['Pizza', 72, '$4,180'], ['Desserts', 58, '$2,960'], ['Drinks', 42, '$1,840']].map(([name, value, amount]) => (
                    <div className="category-row" key={name}><div><span>{name}</span><strong>{amount}</strong></div><div className="progress"><i style={{ width: `${value}%` }}/></div></div>
                  ))}
                </div>
              ) : (
                <div className="growth-list">
                  <div className="growth-row"><div className="growth-icon users"><Icon name="users"/></div><div><span>Active users</span><strong>24,580</strong></div><b>+5.7%</b></div>
                  <div className="growth-row"><div className="growth-icon stores"><Icon name="store"/></div><div><span>Restaurants</span><strong>1,248</strong></div><b>+3.1%</b></div>
                  <div className="bar-chart"><div className="bars">{[46,58,52,68,64,78,72,88,82,94,91,100].map((h, i) => <i key={i} style={{ height: `${h}%` }}/>)}</div><div className="bar-labels"><span>Jan</span><span>Apr</span><span>Jul</span><span>Oct</span><span>Dec</span></div></div>
                </div>
              )}
            </article>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
