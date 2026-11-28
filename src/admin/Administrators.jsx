
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Users, RefreshCw, Save, Trash2, ShieldCheck } from 'lucide-react';

export default function Administrators({ user }) {
  const [admins, setAdmins] = useState([]);
  const [cities, setCities] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isSuperAdmin = user?.role === 'super_admin';

  async function loadData() {
    setLoading(true);
    setError('');

    const [profilesResult, citiesResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, role, city_id'),

      supabase
        .from('cities')
        .select('id, name, state')
        .order('name')
    ]);

    if (profilesResult.error) {
      setError(profilesResult.error.message);
      setAdmins([]);
    } else {
      setAdmins(profilesResult.data || []);
    }

    if (citiesResult.error) {
      setError(citiesResult.error.message);
    } else {
      setCities(citiesResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (isSuperAdmin) loadData();
  }, [isSuperAdmin]);

  function updateDraft(id, field, value) {
    setDrafts(previous => ({
      ...previous,
      [id]: {
        ...previous[id],
        [field]: value
      }
    }));
  }

  async function saveAdmin(admin) {
    const changes = drafts[admin.id] || {};

    const newRole = changes.role ?? admin.role;
    const newCity = changes.city_id !== undefined
      ? changes.city_id
      : admin.city_id;

    if (!['admin', 'super_admin'].includes(newRole)) {
      setError('Invalid administrator role.');
      return;
    }

    setSaving(admin.id);
    setError('');
    setSuccess('');

    const { error } = await supabase
      .from('profiles')
      .update({
        role: newRole,
        city_id: newCity || null
      })
      .eq('id', admin.id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess('Administrator updated successfully.');
      setDrafts(previous => {
        const next = { ...previous };
        delete next[admin.id];
        return next;
      });
      await loadData();
    }

    setSaving('');
  }

  async function removeAdmin(admin) {
    if (admin.id === user.id) {
      setError('You cannot remove your own administrator access.');
      return;
    }

    const confirmed = window.confirm(
      `Remove administrator access for ${admin.full_name || 'this user'}?`
    );

    if (!confirmed) return;

    setSaving(admin.id);
    setError('');
    setSuccess('');

    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', admin.id);

    if (error) {
      setError(error.message);
    } else {
      setSuccess('Administrator access removed successfully.');
      await loadData();
    }

    setSaving('');
  }

  if (!isSuperAdmin) {
    return (
      <section className="mc-content">
        <div className="mc-panel">
          <ShieldCheck size={35} />
          <h2>Access restricted</h2>
          <p>Only Super Admins can manage administrators.</p>
        </div>
      </section>
    );
  }

  const panel = {
    background: '#121a30',
    border: '1px solid #303a55',
    borderRadius: '14px',
    padding: '22px',
    marginBottom: '20px'
  };

  const field = {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #394663',
    background: '#0b1224',
    color: 'white',
    width: '100%',
    minWidth: '130px'
  };

  return (
    <section className="mc-content">
      <div className="mc-wishes-heading">
        <div>
          <h2>Administrator Management</h2>
          <p>Manage administrator roles and city assignments.</p>
        </div>

        <button
          className="mc-wishes-add"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div style={panel}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          <Users size={30} color="#ff829e" />
          <div>
            <h2 style={{ margin: 0 }}>{admins.length}</h2>
            <small style={{ color: '#a1abc3' }}>
              Registered administrator profiles
            </small>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ ...panel, color: '#ff809b' }}>
          {error}
        </div>
      )}

      {success && (
        <div style={{ ...panel, color: '#37d99a' }}>
          {success}
        </div>
      )}

      {loading ? (
        <div style={panel}>Loading administrators...</div>
      ) : admins.length === 0 ? (
        <div style={panel}>No administrator profiles found.</div>
      ) : (
        <div style={{
          display: 'grid',
          gap: '15px'
        }}>
          {admins.map(admin => {
            const draft = drafts[admin.id] || {};
            const isSelf = admin.id === user.id;

            return (
              <article key={admin.id} style={panel}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  marginBottom: '18px'
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 6px' }}>
                      {admin.full_name || 'Unnamed Administrator'}
                    </h3>
                    <small style={{ color: '#929db8' }}>
                      {isSelf ? 'Your account' : 'Administrator account'}
                    </small>
                  </div>

                  <span style={{
                    background: '#26304b',
                    color: '#ff9cbd',
                    padding: '7px 12px',
                    borderRadius: '20px',
                    fontSize: '12px'
                  }}>
                    {admin.role.replace('_', ' ')}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '14px'
                }}>
                  <label>
                    <small>Administrator role</small>
                    <select
                      style={field}
                      value={draft.role ?? admin.role}
                      disabled={isSelf}
                      onChange={e =>
                        updateDraft(admin.id, 'role', e.target.value)
                      }
                    >
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </label>

                  <label>
                    <small>Assigned city</small>
                    <select
                      style={field}
                      value={draft.city_id !== undefined
                        ? draft.city_id || ''
                        : admin.city_id || ''}
                      onChange={e =>
                        updateDraft(admin.id, 'city_id', e.target.value)
                      }
                    >
                      <option value="">No city assigned</option>
                      {cities.map(city => (
                        <option key={city.id} value={city.id}>
                          {city.name}{city.state ? `, ${city.state}` : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div style={{
                  display: 'flex',
                  gap: '10px',
                  marginTop: '18px',
                  flexWrap: 'wrap'
                }}>
                  <button
                    className="mc-wishes-add"
                    onClick={() => saveAdmin(admin)}
                    disabled={saving === admin.id}
                  >
                    <Save size={16} />
                    {saving === admin.id ? 'Saving...' : 'Save Changes'}
                  </button>

                  {!isSelf && (
                    <button
                      onClick={() => removeAdmin(admin)}
                      disabled={saving === admin.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '10px 15px',
                        border: '1px solid #9c405b',
                        borderRadius: '9px',
                        background: 'transparent',
                        color: '#ff829e',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={16} />
                      Remove Access
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
