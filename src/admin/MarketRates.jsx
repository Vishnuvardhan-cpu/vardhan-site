
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Plus, Pencil, Trash2, RefreshCw, X } from 'lucide-react';

export default function MarketRates({ user }) {
  const [rates, setRates] = useState([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadRates();
  }, []);

  async function loadRates() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('market_rates')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) setError(error.message);
    else setRates(data || []);

    setLoading(false);
  }

  function resetForm() {
    setName('');
    setPrice('');
    setEditingId(null);
  }

  async function saveRate(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      vegetable_name: name.trim(),
      price: Number(price),
      updated_at: new Date().toISOString(),
      ...(user?.cityId ? { city_id: user.cityId } : {})
    };

    const result = editingId
      ? await supabase.from('market_rates').update(payload).eq('id', editingId)
      : await supabase.from('market_rates').insert(payload);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(editingId ? 'Market rate updated.' : 'Market rate added.');
      resetForm();
      await loadRates();
    }

    setSaving(false);
  }

  function editRate(rate) {
    setEditingId(rate.id);
    setName(rate.vegetable_name || '');
    setPrice(String(rate.price ?? ''));
    setSuccess('');
    setError('');
  }

  async function deleteRate(id) {
    if (!window.confirm('Delete this market rate?')) return;

    const { error } = await supabase
      .from('market_rates')
      .delete()
      .eq('id', id);

    if (error) setError(error.message);
    else {
      setSuccess('Market rate deleted.');
      await loadRates();
    }
  }

  return (
    <section className="mc-content">
      <div className="mc-section">
        <div className="mc-section-heading">
          <div>
            <h2>Market Rates</h2>
            <p>Manage daily vegetable prices for Palamaner.</p>
          </div>
          <button className="mc-secondary-btn" onClick={loadRates}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <form className="mc-form-card" onSubmit={saveRate}>
          <h3>{editingId ? 'Update Vegetable Price' : 'Add New Vegetable Price'}</h3>

          <div className="mc-form-grid">
            <label className="mc-field">
              Vegetable name
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Example: Tomato"
                required
              />
            </label>

            <label className="mc-field">
              Price (₹ per kg)
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="Example: 40"
                required
              />
            </label>
          </div>

          <div className="mc-form-actions">
            <button className="mc-primary-btn" disabled={saving}>
              <Plus size={17} />
              {saving ? 'Saving...' : editingId ? 'Update Rate' : 'Add Rate'}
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
            <h3>Vegetable Price List</h3>
            <span>{rates.length} items</span>
          </div>

          {loading ? <p className="mc-empty">Loading market rates...</p> : (
            <div className="mc-table-wrap">
              <table className="mc-data-table">
                <thead>
                  <tr>
                    <th>Vegetable</th>
                    <th>Price / kg</th>
                    <th>Last Updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map(rate => (
                    <tr key={rate.id}>
                      <td><strong>{rate.vegetable_name}</strong></td>
                      <td>₹{Number(rate.price).toFixed(2)}</td>
                      <td>{rate.updated_at ? new Date(rate.updated_at).toLocaleString() : '—'}</td>
                      <td>
                        <div className="mc-row-actions">
                          <button className="mc-icon-btn" onClick={() => editRate(rate)} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button className="mc-icon-btn mc-delete-btn" onClick={() => deleteRate(rate.id)} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!rates.length && (
                    <tr><td colSpan="4" className="mc-empty">No market rates added yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
