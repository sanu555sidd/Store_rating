import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Stars = ({ value }) => (
  <span className="stars">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`star ${i <= Math.round(value || 0) ? 'star-filled' : 'star-empty'}`}>★</span>
    ))}
    <span style={{ marginLeft: 4, fontSize: 13, color: 'var(--text-muted)' }}>
      {value ? value.toFixed(1) : 'N/A'}
    </span>
  </span>
);

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'ASC' });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy: sort.field, sortOrder: sort.order };
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
    } catch {
      toast.error('Failed to load stores');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchStores(); }, [filters, sort]);

  const handleSort = (field) => {
    setSort(prev => ({ field, order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const validate = (f) => {
    const errors = {};
    if (f.name.length < 20 || f.name.length > 60) errors.name = 'Name must be 20-60 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errors.email = 'Valid email required';
    if (f.address.length > 400) errors.address = 'Max 400 characters';
    return errors;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSubmitting(true);
    try {
      await api.post('/stores', { ...form, ownerId: form.ownerId || undefined });
      toast.success('Store created');
      setShowModal(false);
      setForm({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create store');
    } finally { setSubmitting(false); }
  };

  const sortIcon = (field) => sort.field === field ? (sort.order === 'ASC' ? ' ↑' : ' ↓') : '';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">Manage registered stores</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Store</button>
      </div>

      <div className="filter-row">
        <input className="form-input" placeholder="Filter by name" value={filters.name} onChange={e => setFilters({ ...filters, name: e.target.value })} />
        <input className="form-input" placeholder="Filter by address" value={filters.address} onChange={e => setFilters({ ...filters, address: e.target.value })} />
      </div>

      {loading ? <div className="loading-page"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {['name', 'email', 'address'].map(f => (
                  <th key={f} onClick={() => handleSort(f)}>{f.charAt(0).toUpperCase() + f.slice(1)}{sortIcon(f)}</th>
                ))}
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No stores found</td></tr>
              ) : stores.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>{s.email}</td>
                  <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address}</td>
                  <td><Stars value={s.averageRating} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add New Store</div>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              {[
                { name: 'name', label: 'Store Name', type: 'text', placeholder: 'Min 20, max 60 chars' },
                { name: 'email', label: 'Store Email', type: 'email', placeholder: 'store@example.com' },
                { name: 'address', label: 'Address', type: 'text', placeholder: 'Max 400 chars' },
                { name: 'ownerId', label: 'Owner User ID (optional)', type: 'text', placeholder: 'UUID of store_owner user' },
              ].map(f => (
                <div className="form-group" key={f.name}>
                  <label className="form-label">{f.label}</label>
                  <input className={`form-input${formErrors[f.name] ? ' error' : ''}`} type={f.type} placeholder={f.placeholder}
                    value={form[f.name]}
                    onChange={e => { setForm({ ...form, [f.name]: e.target.value }); setFormErrors({ ...formErrors, [f.name]: '' }); }}
                    required={f.name !== 'ownerId'} />
                  {formErrors[f.name] && <div className="form-error">{formErrors[f.name]}</div>}
                </div>
              ))}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : 'Create Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
