import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyRestaurants, updateRestaurant } from '../services/restaurantService';
import './Dashboard.css';

const token = () => localStorage.getItem('token');
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  

  async function load() {
    setError('');
    try {
      const res = await fetch('http://localhost:5151/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token()}` }
      });
      if (!res.ok) throw new Error(`Failed to load dashboard (${res.status}).`);
      setData(await res.json());
      setRestaurants(await getMyRestaurants(token()));
    } catch (e) {
      setError(e.message);
    }
  }
  async function refresh() {
  setRefreshing(true);
  await load();
  setRefreshing(false);} 

  useEffect(() => { load(); }, []);

  async function toggle(r) {
    try {
      await updateRestaurant(r.restaurantId, { ...r, isActive: !r.isActive }, token());
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (!data) return <p>{error || 'Loading dashboard...'}</p>;

  const share = (n) => (data.totalOrders ? Math.round((n / data.totalOrders) * 100) : 0);
  const done = share(data.delivered);
  const cancelled = share(data.cancelled);
  const progress = data.totalOrders ? 100 - done - cancelled : 0;
  const max = Math.max(...data.monthly, 1);
  const points = data.monthly.map((v, i) => `${i * 54},${185 - (v / max) * 160}`).join(' ');
  

  const stats = [
    ['Total revenue', `${data.revenue} EGP`, '💰', 'green'],
    ['Total orders', data.totalOrders, '🛍️', 'orange'],
    ['Users', data.users, '👥', 'blue'],
    ['Active restaurants', `${restaurants.filter((r) => r.isActive).length} / ${restaurants.length}`, '🏪', 'purple']
  ];

  return (
    <div className="app-shell">
      <div className="dashboard">
        <div className="page-heading">
          <div>
            <p className="eyebrow">DASHBOARD OVERVIEW</p>
            <h1>Welcome, {user?.fullName || 'there'}!</h1>
          </div>
          <button type="button" className="view-order-btn" onClick={refresh} disabled={refreshing}>
            {refreshing ? 'Refreshing...' : '↻ Refresh'}
          </button>
        </div>

        {error && <p>{error}</p>}

        <section className="stats-grid">
          {stats.map(([label, value, icon, tone]) => (
            <article className="stat-card" key={label}>
              <div className={`stat-icon ${tone}`}>{icon}</div>
              <div className="stat-copy">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            </article>
          ))}
        </section>

        <section className="analytics-grid">
          <article className="card revenue-card">
            <div className="card-header">
              <div>
                <h2>Revenue overview</h2>
                <p>Delivered orders this year (highest month: {Math.max(...data.monthly)} EGP)</p>
              </div>
            </div>
            <div className="chart-wrap">
              <svg className="line-chart" viewBox="0 0 594 190" preserveAspectRatio="none">
                <polyline points={points} fill="none" stroke="#ff7900" strokeWidth="3" />
              </svg>
              <div className="chart-x">{months.map((m) => <span key={m}>{m}</span>)}</div>
            </div>
          </article>

          <article className="card order-card">
            <div className="card-header"><div><h2>Order statistics</h2></div></div>
            <div className="donut-area">
              <div
                className="donut"
                style={{ background: `conic-gradient(#ff7900 0 ${done}%, #f4b56a ${done}% ${done + progress}%, #9bc8ff ${done + progress}% 100%)` }}
              >
                <div><strong>{data.totalOrders}</strong><span>Orders</span></div>
              </div>
              <div className="legend">
                {[['Delivered', done, '#ff7900'], ['In progress', progress, '#f4b56a'], ['Cancelled', cancelled, '#9bc8ff']].map(([label, value, color]) => (
                  <div key={label}>
                    <span className="legend-name"><i style={{ background: color }} />{label}</span>
                    <strong>{value}%</strong>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>

        <article className="card recent-card">
          <div className="card-header"><div><h2>Recent orders</h2></div></div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>{['Order', 'Customer', 'Restaurant', 'Items', 'Total', 'Status'].map((h) => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {data.recent.map((o) => (
                  <tr key={o.orderId}>
                    <td><strong>#{o.orderId}</strong></td>
                    <td>{o.customer}</td>
                    <td>{o.restaurant}</td>
                    <td>{o.items}</td>
                    <td><strong>{o.totalPrice} EGP</strong></td>
                    <td><span className={`status ${o.status.toLowerCase()}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="card recent-card">
          <div className="card-header"><div><h2>Restaurants</h2></div></div>
          <div className="table-wrap">
            <table>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.restaurantId}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.isActive ? '● Active' : '○ Inactive'}</td>
                    <td>
                      <button type="button" className="view-order-btn" onClick={() => toggle(r)}>
                        {r.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </div>
  );
}