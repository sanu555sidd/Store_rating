import React, { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function UpdatePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Required';
    if (form.newPassword.length < 8 || form.newPassword.length > 16) errs.newPassword = 'Must be 8-16 characters';
    else if (!/[A-Z]/.test(form.newPassword)) errs.newPassword = 'Must contain an uppercase letter';
    else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.newPassword)) errs.newPassword = 'Must contain a special character';
    if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await api.put('/auth/update-password', { currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password updated successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setErrors({});
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 480 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Change Password</h1>
          <p className="page-subtitle">Update your account password</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {[
            { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
            { name: 'newPassword', label: 'New Password', placeholder: '8-16 chars, 1 uppercase, 1 special char' },
            { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Repeat new password' },
          ].map(f => (
            <div className="form-group" key={f.name}>
              <label className="form-label">{f.label}</label>
              <input
                className={`form-input${errors[f.name] ? ' error' : ''}`}
                type="password"
                placeholder={f.placeholder}
                value={form[f.name]}
                onChange={e => { setForm({ ...form, [f.name]: e.target.value }); setErrors({ ...errors, [f.name]: '' }); }}
              />
              {errors[f.name] && <div className="form-error">{errors[f.name]}</div>}
            </div>
          ))}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <span className="spinner" /> : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
