import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const StarRating = ({ value, onChange, size = 22 }) => (
  <div className="stars">
    {[1, 2, 3, 4, 5].map(i => (
      <span
        key={i}
        className={`star ${i <= value ? 'star-filled' : 'star-empty'}`}
        style={{ fontSize: size, cursor: onChange ? 'pointer' : 'default' }}
        onClick={() => onChange && onChange(i)}
      >★</span>
    ))}
  </div>
);

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [ratingModal, setRatingModal] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await api.get('/stores', { params: search });
      setStores(res.data.stores);
    } catch {
      toast.error('Failed to load stores');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchStores(); }, [search]);

  const openRating = (store) => {
    setRatingModal(store);
    setRatingValue(store.userRating || 0);
  };

  const handleSubmitRating = async () => {
    if (!ratingValue) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      const isUpdate = !!ratingModal.userRating;
      if (isUpdate) {
        await api.put('/ratings', { storeId: ratingModal.id, rating: ratingValue });
        toast.success('Rating updated!');
      } else {
        await api.post('/ratings', { storeId: ratingModal.id, rating: ratingValue });
        toast.success('Rating submitted!');
      }
      setRatingModal(null);
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">Browse and rate stores</p>
        </div>
      </div>

      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input className="form-input" placeholder="Search by name..." value={search.name}
            onChange={e => setSearch({ ...search, name: e.target.value })} />
        </div>
        <div className="search-input-wrap">
          <span className="search-icon">📍</span>
          <input className="form-input" placeholder="Search by address..." value={search.address}
            onChange={e => setSearch({ ...search, address: e.target.value })} />
        </div>
      </div>

      {loading ? <div className="loading-page"><div className="spinner" /></div> : stores.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏪</div>
          <h3>No stores found</h3>
          <p>Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="stores-grid">
          {stores.map(store => (
            <div key={store.id} className="store-card">
              <div className="store-name">{store.name}</div>
              <div className="store-address">📍 {store.address}</div>

              <div style={{ marginBottom: 12 }}>
                <div className="rating-label" style={{ marginBottom: 4 }}>Overall Rating</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <StarRating value={Math.round(store.averageRating || 0)} size={18} />
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {store.averageRating ? `${store.averageRating} (${store.totalRatings})` : 'No ratings yet'}
                  </span>
                </div>
              </div>

              <div className="rating-row">
                <div>
                  <div className="rating-label">Your Rating</div>
                  {store.userRating ? (
                    <StarRating value={store.userRating} size={16} />
                  ) : (
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Not rated</span>
                  )}
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => openRating(store)}>
                  {store.userRating ? '✏️ Edit' : '⭐ Rate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {ratingModal && (
        <div className="modal-overlay" onClick={() => setRatingModal(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{ratingModal.userRating ? 'Update Rating' : 'Rate Store'}</div>
              <button className="close-btn" onClick={() => setRatingModal(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>{ratingModal.name}</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
              <div className="stars">
                {[1, 2, 3, 4, 5].map(i => (
                  <span key={i} className={`star ${i <= ratingValue ? 'star-filled' : 'star-empty'}`}
                    style={{ fontSize: 40, cursor: 'pointer' }}
                    onClick={() => setRatingValue(i)}>★</span>
                ))}
              </div>
            </div>
            {ratingValue > 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
                You selected: <strong style={{ color: 'var(--text)' }}>{ratingValue} star{ratingValue > 1 ? 's' : ''}</strong>
              </p>
            )}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setRatingModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmitRating} disabled={submitting || !ratingValue}>
                {submitting ? <span className="spinner" /> : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
