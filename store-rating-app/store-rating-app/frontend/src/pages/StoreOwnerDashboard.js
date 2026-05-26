import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Stars = ({ value, size = 18 }) => (
  <div className="stars">
    {[1, 2, 3, 4, 5].map(i => (
      <span key={i} className={`star ${i <= Math.round(value || 0) ? 'star-filled' : 'star-empty'}`} style={{ fontSize: size }}>★</span>
    ))}
  </div>
);

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ field: 'name', order: 'ASC' });

  useEffect(() => {
    api.get('/stores/owner/dashboard')
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const sortedRatings = data?.store?.ratings ? [...data.store.ratings].sort((a, b) => {
    const av = sort.field === 'name' ? a.user?.name : sort.field === 'rating' ? a.rating : a.createdAt;
    const bv = sort.field === 'name' ? b.user?.name : sort.field === 'rating' ? b.rating : b.createdAt;
    if (av < bv) return sort.order === 'ASC' ? -1 : 1;
    if (av > bv) return sort.order === 'ASC' ? 1 : -1;
    return 0;
  }) : [];

  const handleSort = (field) => setSort(prev => ({ field, order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  const sortIcon = (field) => sort.field === field ? (sort.order === 'ASC' ? ' ↑' : ' ↓') : '';

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  if (!data?.store) {
    return (
      <div className="empty-state" style={{ paddingTop: 100 }}>
        <div className="empty-state-icon">🏪</div>
        <h3>No Store Assigned</h3>
        <p>Contact an administrator to assign a store to your account.</p>
      </div>
    );
  }

  const { store } = data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Store</h1>
          <p className="page-subtitle">Monitor your store performance</p>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-number">{store.totalRatings}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div className="stat-number">{store.averageRating ?? '—'}</div>
            {store.averageRating && <Stars value={store.averageRating} size={22} />}
          </div>
          <div className="stat-label">Average Rating</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 12 }}>Store Info</h3>
        <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
          <div><span style={{ color: 'var(--text-muted)', marginRight: 12 }}>Name:</span>{store.name}</div>
          <div><span style={{ color: 'var(--text-muted)', marginRight: 12 }}>Email:</span>{store.email}</div>
          <div><span style={{ color: 'var(--text-muted)', marginRight: 12 }}>Address:</span>{store.address}</div>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Ratings Received</h2>
        {sortedRatings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">⭐</div>
            <h3>No ratings yet</h3>
            <p>Your store hasn't received any ratings.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th onClick={() => handleSort('name')}>User{sortIcon('name')}</th>
                  <th>Email</th>
                  <th onClick={() => handleSort('rating')}>Rating{sortIcon('rating')}</th>
                  <th onClick={() => handleSort('date')}>Date{sortIcon('date')}</th>
                </tr>
              </thead>
              <tbody>
                {sortedRatings.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.user?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{r.user?.email}</td>
                    <td><Stars value={r.rating} size={16} /> <span style={{ marginLeft: 4, fontSize: 13 }}>{r.rating}/5</span></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
