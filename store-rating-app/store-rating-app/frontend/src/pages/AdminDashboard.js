import React, { useEffect, useState } from 'react';
import api from '../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/dashboard/stats')
      .then(res => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Platform overview & statistics</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-number">{stats?.totalUsers ?? '—'}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats?.totalStores ?? '—'}</div>
          <div className="stat-label">Total Stores</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats?.totalRatings ?? '—'}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Quick Actions</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Use the sidebar to manage users and stores. You can add new users, create stores, and monitor activity across the platform.
        </p>
      </div>
    </div>
  );
}
