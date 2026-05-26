import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const SORT_FIELDS = ['name', 'email', 'address', 'role'];

const validate = (form) => {
  const errors = {};
  if (form.name.length < 20 || form.name.length > 60) errors.name = 'Name must be 20-60 characters';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Valid email required';
  if (form.address.length > 400) errors.address = 'Address max 400 chars';
  if (form.password.length < 8 || form.password.length > 16) errors.password = 'Password must be 8-16 characters';
  else if (!/[A-Z]/.test(form.password)) errors.password = 'Need one uppercase letter';
  else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) errors.password = 'Need one special character';
  return errors;
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ field: 'name', order: 'ASC' });
  const [showModal, setShowModal] = useState(false);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy: sort.field, sortOrder: sort.order };
      const res = await api.get('/users', { params });
      setUsers(res.data.users);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [filters, sort]);

  const handleSort = (field) => {
    setSort(prev => ({
      field,
      order: prev.field === field && prev.order === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const handleViewDetail = async (id) => {
    try {
      const res = await api.get(`/users/${id}`);
      setDetail(res.data);
    } catch { toast.error('Failed to load user'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSubmitting(true);
    try {
      await api.post('/users', form);
      toast.success('User created successfully');
      setShowModal(false);
      setForm({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally { setSubmitting(false); }
  };

  const sortIcon = (field) => sort.field === field ? (sort.order === 'ASC' ? ' ↑' : ' ↓') : '';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage platform users</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
      </div>

      <div className="filter-row">
        {['name', 'email', 'address'].map(f => (
          <input
            key={f}
            className="form-input"
            placeholder={`Filter by ${f}`}
            value={filters[f]}
            onChange={e => setFilters({ ...filters, [f]: e.target.value })}
          />
        ))}
        <select className="form-input form-select" value={filters.role} onChange={e => setFilters({ ...filters, role: e.target.value })}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      {loading ? <div className="loading-page"><div className="spinner" /></div> : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                {SORT_FIELDS.map(f => (
                  <th key={f} onClick={() => handleSort(f)}>{f.charAt(0).toUpperCase() + f.slice(1)}{sortIcon(f)}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No users found</td></tr>
              ) : users.map(u => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => handleViewDetail(u.id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Add New User</div>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              {[
                { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Min 20 chars' },
                { name: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
                { name: 'address', label: 'Address', type: 'text', placeholder: 'Max 400 chars' },
                { name: 'password', label: 'Password', type: 'password', placeholder: '8-16 chars, 1 uppercase, 1 special' },
              ].map(f => (
                <div className="form-group" key={f.name}>
                  <label className="form-label">{f.label}</label>
                  <input className={`form-input${formErrors[f.name] ? ' error' : ''}`} type={f.type} placeholder={f.placeholder}
                    value={form[f.name]} onChange={e => { setForm({ ...form, [f.name]: e.target.value }); setFormErrors({ ...formErrors, [f.name]: '' }); }} required />
                  {formErrors[f.name] && <div className="form-error">{formErrors[f.name]}</div>}
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-input form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="user">Normal User</option>
                  <option value="admin">Administrator</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <span className="spinner" /> : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">User Details</div>
              <button className="close-btn" onClick={() => setDetail(null)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                ['Name', detail.user.name],
                ['Email', detail.user.email],
                ['Address', detail.user.address],
                ['Role', <span className={`badge badge-${detail.user.role}`}>{detail.user.role.replace('_', ' ')}</span>],
                ...(detail.user.role === 'store_owner' ? [
                  ['Store', detail.storeName || 'N/A'],
                  ['Average Rating', detail.storeRating ? `⭐ ${detail.storeRating}` : 'No ratings yet'],
                ] : []),
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', gap: 16 }}>
                  <div style={{ width: 120, color: 'var(--text-muted)', fontSize: 13, fontWeight: 600, paddingTop: 2 }}>{label}</div>
                  <div style={{ flex: 1, fontSize: 14 }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
