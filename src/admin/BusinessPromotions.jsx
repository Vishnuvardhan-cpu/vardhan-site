
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Plus, Pencil, Trash2, RefreshCw, X, ExternalLink } from 'lucide-react';

export default function BusinessPromotions({ user }) {
  const [items, setItems] = useState([]);
  const [business, setBusiness] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadPromotions();
  }, []);

  async function loadPromotions() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setItems(data || []);

    setLoading(false);
  }

  function resetForm() {
    setBusiness('');
    setDescription('');
    setImageUrl('');
    setStartDate('');
    setEndDate('');
    setEditingId(null);
  }

  async function savePromotion(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    if (startDate && endDate && endDate < startDate) {
      setError('End date must be after the start date.');
      setSaving(false);
      return;
    }

    const payload = {
      business_name: business.trim(),
      description: description.trim(),
      image_url: imageUrl.trim() || null,
      start_date: startDate || null,
      end_date: endDate || null,
      ...(user?.cityId ? { city_id: user.cityId } : {})
    };

    const result = editingId
      ? await supabase.from('promotions').update(payload).eq('id', editingId)
      : await supabase.from('promotions').insert(payload);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(editingId ? 'Promotion updated.' : 'Promotion added.');
      resetForm();
      await loadPromotions();
    }

    setSaving(false);
  }

  function editPromotion(item) {
    setEditingId(item.id);
    setBusiness(item.business_name || '');
    setDescription(item.description || '');
    setImageUrl(item.image_url || '');
    setStartDate(item.start_date || '');
    setEndDate(item.end_date || '');
    setError('');
    setSuccess('');
  }

  async function deletePromotion(id) {
    if (!window.confirm('Delete this business promotion?')) return;

    const { error } = await supabase.from('promotions').delete().eq('id', id);

    if (error) setError(error.message);
    else {
      setSuccess('Promotion deleted.');
      await loadPromotions();
    }
  }

  return (
    <section className="mc-content">
      <div className="mc-section">
        <div className="mc-section-heading">
          <div>
            <h2>Business Promotions</h2>
            <p>Manage local business advertisements and campaigns.</p>
          </div>
          <button className="mc-secondary-btn" onClick={loadPromotions}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <form className="mc-form-card" onSubmit={savePromotion}>
          <h3>{editingId ? 'Edit Promotion' : 'Add Business Promotion'}</h3>

          <div className="mc-form-grid">
            <label className="mc-field">
              Business name
              <input
                value={business}
                onChange={e => setBusiness(e.target.value)}
                placeholder="Enter business name"
                required
              />
            </label>

            <label className="mc-field">
              Poster image URL (optional)
              <input
                type="url"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                placeholder="https://example.com/poster.jpg"
              />
            </label>

            <label className="mc-field">
              Promotion start date
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </label>

            <label className="mc-field">
              Promotion end date
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </label>

            <label className="mc-field mc-field-full">
              Description
              <textarea
                rows="4"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe the offer, products or services..."
              />
            </label>
          </div>

          <div className="mc-form-actions">
            <button className="mc-primary-btn" disabled={saving}>
              <Plus size={17} />
              {saving ? 'Saving...' : editingId ? 'Update Promotion' : 'Publish Promotion'}
            </button>

            {editingId && (
              <button type="button" className="mc-secondary-btn" onClick={resetForm}>
                <X size={16} /> Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="mc-message mc-message-error">{error}</p>}
        {success && <p className="mc-message mc-message-success">{success}</p>}

        <div className="mc-data-card">
          <div className="mc-data-heading">
            <h3>Business Promotions</h3>
            <span>{items.length} promotions</span>
          </div>

          {loading ? <p className="mc-empty">Loading promotions...</p> : (
            <div className="mc-promotion-list">
              {items.map(item => (
                <article className="mc-promotion-item" key={item.id}>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.business_name} />
                  ) : (
                    <div className="mc-promotion-placeholder">No Image</div>
                  )}

                  <div className="mc-promotion-info">
                    <h4>{item.business_name}</h4>
                    <p>{item.description || 'No description provided.'}</p>
                    <small>
                      {item.start_date || 'No start date'} — {item.end_date || 'No end date'}
                    </small>
                    {item.image_url && (
                      <a href={item.image_url} target="_blank" rel="noreferrer">
                        View image <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  <div className="mc-row-actions">
                    <button className="mc-icon-btn" onClick={() => editPromotion(item)} title="Edit">
                      <Pencil size={16} />
                    </button>
                    <button className="mc-icon-btn mc-delete-btn" onClick={() => deletePromotion(item.id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}

              {!items.length && <p className="mc-empty">No business promotions added yet.</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
