
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Plus, Pencil, Trash2, RefreshCw, X } from 'lucide-react';

export default function Notices({ user }) {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadNotices();
  }, []);

  async function loadNotices() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setNotices(data || []);

    setLoading(false);
  }

  function resetForm() {
    setTitle('');
    setContent('');
    setEditingId(null);
  }

  async function saveNotice(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      title: title.trim(),
      content: content.trim(),
      ...(user?.cityId ? { city_id: user.cityId } : {})
    };

    const result = editingId
      ? await supabase.from('notices').update(payload).eq('id', editingId)
      : await supabase.from('notices').insert(payload);

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(editingId ? 'Notice updated.' : 'Notice published.');
      resetForm();
      await loadNotices();
    }

    setSaving(false);
  }

  function editNotice(item) {
    setEditingId(item.id);
    setTitle(item.title || '');
    setContent(item.content || '');
    setError('');
    setSuccess('');
  }

  async function deleteNotice(id) {
    if (!window.confirm('Delete this notice?')) return;

    const { error } = await supabase.from('notices').delete().eq('id', id);

    if (error) setError(error.message);
    else {
      setSuccess('Notice deleted.');
      await loadNotices();
    }
  }

  return (
    <section className="mc-content">
      <div className="mc-section">
        <div className="mc-section-heading">
          <div>
            <h2>Notices & Announcements</h2>
            <p>Publish important information for Palamaner residents.</p>
          </div>
          <button className="mc-secondary-btn" onClick={loadNotices}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <form className="mc-form-card" onSubmit={saveNotice}>
          <h3>{editingId ? 'Edit Notice' : 'Create New Notice'}</h3>

          <div className="mc-form-grid">
            <label className="mc-field mc-field-full">
              Notice title
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Enter notice title"
                required
              />
            </label>

            <label className="mc-field mc-field-full">
              Notice details
              <textarea
                rows="5"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write the announcement details..."
                required
              />
            </label>
          </div>

          <div className="mc-form-actions">
            <button className="mc-primary-btn" disabled={saving}>
              <Plus size={17} />
              {saving ? 'Saving...' : editingId ? 'Update Notice' : 'Publish Notice'}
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
            <h3>Published Notices</h3>
            <span>{notices.length} notices</span>
          </div>

          {loading ? <p className="mc-empty">Loading notices...</p> : (
            <div className="mc-notice-list">
              {notices.map(item => (
                <article className="mc-notice-item" key={item.id}>
                  <div className="mc-notice-info">
                    <small>{item.created_at ? new Date(item.created_at).toLocaleString() : ''}</small>
                    <h4>{item.title}</h4>
                    <p>{item.content}</p>
                  </div>

                  <div className="mc-row-actions">
                    <button className="mc-icon-btn" onClick={() => editNotice(item)} title="Edit">
                      <Pencil size={16} />
                    </button>
                    <button className="mc-icon-btn mc-delete-btn" onClick={() => deleteNotice(item.id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}

              {!notices.length && <p className="mc-empty">No notices published yet.</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
