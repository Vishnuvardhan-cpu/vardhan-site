
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Image as ImageIcon,
  Upload,
  RefreshCw
} from 'lucide-react';

const BUCKET = 'wishes';
const MAX_PHOTOS = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CATEGORIES = [
  'Birthday',
  'Wedding',
  'Festival',
  'Congratulations',
  'Anniversary',
  'Condolences',
  'General'
];

const emptyForm = {
  title: '',
  category: 'Birthday',
  message: ''
};

function getStoragePath(url) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;

  if (!url || !url.includes(marker)) return null;

  try {
    return decodeURIComponent(url.split(marker)[1]);
  } catch {
    return null;
  }
}

export default function Wishes({ user }) {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [newPhotos, setNewPhotos] = useState([]);

  useEffect(() => {
    loadWishes();

    return () => {
      newPhotos.forEach(photo => URL.revokeObjectURL(photo.preview));
    };
    // Load wishes when this page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadWishes() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('wishes')
      .select('id, title, category, message, image_url, image_urls, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setWishes(data || []);
    }

    setLoading(false);
  }

  function clearNewPhotos() {
    newPhotos.forEach(photo => URL.revokeObjectURL(photo.preview));
    setNewPhotos([]);
  }

  function closeForm() {
    clearNewPhotos();
    setExistingPhotos([]);
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError('');
  }

  function openAddForm() {
    closeForm();
    setShowForm(true);
  }

  function openEditForm(wish) {
    clearNewPhotos();

    const photos =
      wish.image_urls?.length > 0
        ? wish.image_urls
        : wish.image_url
          ? [wish.image_url]
          : [];

    setEditingId(wish.id);
    setExistingPhotos(photos);

    setForm({
      title: wish.title || '',
      category: wish.category || 'General',
      message: wish.message || ''
    });

    setError('');
    setShowForm(true);
  }

  function handlePhotoSelection(e) {
    const selected = Array.from(e.target.files || []);
    e.target.value = '';

    if (!selected.length) return;

    const availableSlots =
      MAX_PHOTOS - existingPhotos.length - newPhotos.length;

    if (selected.length > availableSlots) {
      setError(`You can select only ${availableSlots} more photo(s). Maximum is 3.`);
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    for (const file of selected) {
      if (!allowedTypes.includes(file.type)) {
        setError('Only JPG, PNG and WEBP images are allowed.');
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError('Each image must be smaller than 5 MB.');
        return;
      }
    }

    const prepared = selected.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setNewPhotos(current => [...current, ...prepared]);
    setError('');
  }

  function removeExistingPhoto(index) {
    setExistingPhotos(current =>
      current.filter((_, i) => i !== index)
    );
  }

  function removeNewPhoto(index) {
    setNewPhotos(current => {
      const photo = current[index];

      if (photo) {
        URL.revokeObjectURL(photo.preview);
      }

      return current.filter((_, i) => i !== index);
    });
  }

  async function uploadPhotos() {
    const uploadedUrls = [];
    const uploadedPaths = [];

    for (const photo of newPhotos) {
      const extension = photo.file.name.split('.').pop().toLowerCase();
      const filePath =
        `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, photo.file, {
          contentType: photo.file.type,
          upsert: false
        });

      if (error) {
        if (uploadedPaths.length) {
          await supabase.storage.from(BUCKET).remove(uploadedPaths);
        }

        throw new Error(error.message);
      }

      uploadedPaths.push(filePath);

      const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(filePath);

      uploadedUrls.push(data.publicUrl);
    }

    return { uploadedUrls, uploadedPaths };
  }

  async function saveWish(e) {
    console.log('PUBLISH BUTTON CLICKED');
    e.preventDefault();

    if (existingPhotos.length + newPhotos.length > MAX_PHOTOS) {
      setError('Maximum 3 photos are allowed.');
      return;
    }

    setSaving(true);
    setError('');

    let uploadedPaths = [];

    try {
      const { uploadedUrls, uploadedPaths: paths } =
        await uploadPhotos();

      uploadedPaths = paths;

      const finalPhotos = [
        ...existingPhotos,
        ...uploadedUrls
      ];

      const wishData = {
        title: form.title.trim(),
        category: form.category,
        message: form.message.trim() || null,
        image_urls: finalPhotos,
        image_url: finalPhotos[0] || null
      };

      let result;

      if (editingId) {
        result = await supabase
          .from('wishes')
          .update(wishData)
          .eq('id', editingId);
      } else {
        result = await supabase
          .from('wishes')
          .insert([wishData]);
      }

      if (result.error) {
        if (uploadedPaths.length) {
          await supabase.storage.from(BUCKET).remove(uploadedPaths);
        }

        throw new Error(result.error.message);
      }

      if (editingId) {
        const oldWish = wishes.find(w => w.id === editingId);

        const oldPhotos = oldWish?.image_urls?.length
          ? oldWish.image_urls
          : oldWish?.image_url
            ? [oldWish.image_url]
            : [];

        const removedPaths = oldPhotos
          .filter(url => !finalPhotos.includes(url))
          .map(getStoragePath)
          .filter(Boolean);

        if (removedPaths.length) {
          await supabase.storage.from(BUCKET).remove(removedPaths);
        }
      }

      closeForm();
      await loadWishes();
    } catch (err) {
      setError(err.message || 'Unable to save wish.');
    }

    setSaving(false);
  }

  async function deleteWish(wish) {
    if (!window.confirm('Are you sure you want to delete this wish and its photos?')) {
      return;
    }

    setError('');

    const { error } = await supabase
      .from('wishes')
      .delete()
      .eq('id', wish.id);

    if (error) {
      setError(error.message);
      return;
    }

    const photos = wish.image_urls?.length
      ? wish.image_urls
      : wish.image_url
        ? [wish.image_url]
        : [];

    const paths = photos.map(getStoragePath).filter(Boolean);

    if (paths.length) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove(paths);

      if (storageError) {
        setError('Wish deleted, but some photos could not be removed: ' + storageError.message);
      }
    }

    setWishes(current =>
      current.filter(item => item.id !== wish.id)
    );
  }

  return (
    <section className="mc-content">
      <div className="mc-panel">

        <div className="mc-wishes-heading">
          <div>
            <h2>Wishes & Posters</h2>
            <p>
              Manage birthday wishes, festival greetings and special posters.
            </p>
          </div>

          <button className="mc-wishes-add" onClick={openAddForm}>
            <Plus size={18} />
            Add New Wish
          </button>
        </div>

        {error && <p className="admin-error">{error}</p>}

        {showForm && (
          <form className="mc-wishes-form" onSubmit={saveWish}>

            <div className="mc-wishes-form-heading">
              <h3>{editingId ? 'Edit Wish' : 'Create New Wish'}</h3>

              <button type="button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <label>Wish title *</label>
            <input
              value={form.title}
              onChange={e =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="Example: Happy Birthday!"
              required
            />

            <label>Category *</label>
            <select
              value={form.category}
              onChange={e =>
                setForm({ ...form, category: e.target.value })
              }
              required
            >
              {CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label>Message (Optional)</label>
            <textarea
              value={form.message}
              onChange={e =>
                setForm({ ...form, message: e.target.value })
              }
              placeholder="Write your wishes here..."
              rows={4}
            />

            <div className="mc-photo-upload-section">
              <div className="mc-photo-upload-heading">
                <div>
                  <h3>Photos (Optional)</h3>
                  <p>Select up to 3 photos. Each photo can be up to 5 MB.</p>
                </div>

                <span>
                  {existingPhotos.length + newPhotos.length}/3
                </span>
              </div>

              <div className="mc-photo-grid">

                {existingPhotos.map((url, index) => (
                  <div className="mc-photo-preview" key={url}>
                    <img src={url} alt={`Existing photo ${index + 1}`} />

                    <button
                      type="button"
                      onClick={() => removeExistingPhoto(index)}
                      aria-label="Remove photo"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {newPhotos.map((photo, index) => (
                  <div className="mc-photo-preview" key={photo.preview}>
                    <img src={photo.preview} alt={`New photo ${index + 1}`} />

                    <button
                      type="button"
                      onClick={() => removeNewPhoto(index)}
                      aria-label="Remove photo"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}

                {existingPhotos.length + newPhotos.length < MAX_PHOTOS && (
                  <label className="mc-photo-upload-box">
                    <Upload size={26} />
                    <strong>Add Photos</strong>
                    <small>JPG, PNG, WEBP</small>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handlePhotoSelection}
                      hidden
                    />
                  </label>
                )}

              </div>

              <p className="mc-photo-optional-note">
                Photos are optional. You can publish a wish without any images.
              </p>
            </div>

            <div className="mc-wishes-form-actions">
              <button type="button" onClick={closeForm}>
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Wish'
                    : 'Publish Wish'}
              </button>
            </div>

          </form>
        )}

        <div className="mc-wishes-stats">
          <div>
            <strong>{wishes.length}</strong>
            <span>Total Wishes</span>
          </div>
        </div>

        {loading ? (
          <p>Loading wishes...</p>
        ) : wishes.length === 0 ? (
          <div className="mc-wishes-empty">
            <ImageIcon size={38} />
            <h3>No wishes yet</h3>
            <p>Create your first wish or poster.</p>

            <button className="mc-wishes-add" onClick={openAddForm}>
              <Plus size={18} />
              Create First Wish
            </button>
          </div>
        ) : (
          <div className="mc-wishes-grid">
            {wishes.map(wish => {
              const photos = wish.image_urls?.length
                ? wish.image_urls
                : wish.image_url
                  ? [wish.image_url]
                  : [];

              return (
                <article className="mc-wish-card" key={wish.id}>

                  {photos.length > 0 ? (
                    <div className="mc-wish-card-photos">
                      {photos.map((url, index) => (
                        <img
                          key={url}
                          src={url}
                          alt={`${wish.title} ${index + 1}`}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mc-wish-no-image">
                      <ImageIcon size={35} />
                      <span>No photo</span>
                    </div>
                  )}

                  <div className="mc-wish-card-content">
                    <span className="mc-wish-category">
                      {wish.category || 'General'}
                    </span>

                    <h3>{wish.title}</h3>

                    <p>{wish.message || 'No message added.'}</p>

                    <small>
                      {wish.created_at
                        ? new Date(wish.created_at).toLocaleDateString()
                        : ''}
                    </small>

                    <div className="mc-wish-actions">
                      <button onClick={() => openEditForm(wish)}>
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button onClick={() => deleteWish(wish)}>
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </div>

                </article>
              );
            })}
          </div>
        )}

        <button className="mc-wishes-refresh" onClick={loadWishes}>
          <RefreshCw size={15} />
          Refresh Wishes
        </button>

      </div>
    </section>
  );
}
