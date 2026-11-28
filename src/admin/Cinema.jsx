
import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase';
import {
  Film, Plus, Pencil, Trash2, X, Upload, Image as ImageIcon
} from 'lucide-react';

export default function Cinema({ user }) {
  const fileRef = useRef(null);

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    movie_name: '',
    theatre_name: '',
    show_time: '',
    release_date: ''
  });

  useEffect(() => {
    loadMovies();
  }, []);

  async function loadMovies() {
    setLoading(true);

    const { data, error } = await supabase
      .from('cinema')
      .select('*')
      .order('movie_name', { ascending: true });

    if (error) {
      setMessage(error.message);
    } else {
      setMovies(data || []);
    }

    setLoading(false);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowed.includes(file.type)) {
      setMessage('Please select JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image size must be less than 5 MB.');
      event.target.value = '';
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setMessage('');
  }

  function resetForm() {
    setForm({
      movie_name: '',
      theatre_name: '',
      show_time: '',
      release_date: ''
    });

    setEditingId(null);
    setSelectedFile(null);
    setPreview('');

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  }

  function editMovie(movie) {
    setEditingId(movie.id);

    setForm({
      movie_name: movie.movie_name || '',
      theatre_name: movie.theatre_name || '',
      show_time: movie.show_time || '',
      release_date: movie.release_date || ''
    });

    setSelectedFile(null);
    setPreview(movie.banner_url || '');

    if (fileRef.current) {
      fileRef.current.value = '';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveMovie(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');

    let bannerUrl = editingId
      ? movies.find(movie => movie.id === editingId)?.banner_url || ''
      : '';

    let bannerPath = editingId
      ? movies.find(movie => movie.id === editingId)?.banner_path || ''
      : '';

    let newUploadedPath = '';

    try {
      if (selectedFile) {
        const extension = selectedFile.name.split('.').pop().toLowerCase();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('cinema')
          .upload(path, selectedFile, {
            contentType: selectedFile.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        newUploadedPath = path;

        const { data } = supabase.storage
          .from('cinema')
          .getPublicUrl(path);

        bannerUrl = data.publicUrl;
        bannerPath = path;
      }

      const payload = {
        movie_name: form.movie_name.trim(),
        theatre_name: form.theatre_name.trim(),
        show_time: form.show_time.trim(),
        banner_url: bannerUrl || null,
        banner_path: bannerPath || null,
        release_date: form.release_date || null
      };

      if (user?.cityId) {
        payload.city_id = user.cityId;
      }

      let result;

      if (editingId) {
        result = await supabase
          .from('cinema')
          .update(payload)
          .eq('id', editingId);
      } else {
        result = await supabase
          .from('cinema')
          .insert([payload]);
      }

      if (result.error) throw result.error;

      // Delete the old image only after the database update succeeds.
      if (editingId && selectedFile) {
        const oldMovie = movies.find(movie => movie.id === editingId);

        if (oldMovie?.banner_path) {
          await supabase.storage
            .from('cinema')
            .remove([oldMovie.banner_path]);
        }
      }

      setMessage(editingId ? 'Movie updated successfully!' : 'Movie added successfully!');
      resetForm();
      await loadMovies();

    } catch (error) {
      // Remove a newly uploaded image if saving the movie failed.
      if (newUploadedPath) {
        await supabase.storage.from('cinema').remove([newUploadedPath]);
      }

      setMessage(error.message || 'Something went wrong.');
    }

    setSaving(false);
  }

  async function deleteMovie(movie) {
    if (!window.confirm(`Delete ${movie.movie_name}?`)) return;

    setMessage('');

    const { error } = await supabase
      .from('cinema')
      .delete()
      .eq('id', movie.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (movie.banner_path) {
      await supabase.storage
        .from('cinema')
        .remove([movie.banner_path]);
    }

    setMessage('Movie deleted successfully!');
    await loadMovies();
  }

  return (
    <div className="mc-section">
      <div className="mc-section-heading">
        <div>
          <h2><Film size={23} /> Cinema Management</h2>
          <p>Add movies, theatre details, timings and movie banners.</p>
        </div>
      </div>

      {message && (
        <div className="mc-message">
          {message}
        </div>
      )}

      <form className="mc-form-card" onSubmit={saveMovie}>
        <h3>{editingId ? 'Edit Movie' : 'Add New Movie'}</h3>

        <div className="mc-form-grid">
          <div className="mc-field">
            <label>Movie Name *</label>
            <input
              value={form.movie_name}
              onChange={e => setForm({ ...form, movie_name: e.target.value })}
              placeholder="Enter movie name"
              required
            />
          </div>

          <div className="mc-field">
            <label>Theatre Name *</label>
            <input
              value={form.theatre_name}
              onChange={e => setForm({ ...form, theatre_name: e.target.value })}
              placeholder="Enter theatre name"
              required
            />
          </div>

          <div className="mc-field">
            <label>Show Timings *</label>
            <input
              value={form.show_time}
              onChange={e => setForm({ ...form, show_time: e.target.value })}
              placeholder="Example: 10:30 AM, 2:00 PM, 6:30 PM"
              required
            />
          </div>

          <div className="mc-field">
            <label>Release Date (Optional)</label>
            <input
              type="date"
              value={form.release_date}
              onChange={e => setForm({ ...form, release_date: e.target.value })}
            />
          </div>

          <div className="mc-field mc-cinema-upload">
            <label>Movie Banner / Poster (Optional)</label>

            <label className="mc-cinema-upload-box">
              <Upload size={22} />
              <span>{selectedFile ? selectedFile.name : 'Choose movie banner'}</span>
              <small>JPG, PNG or WEBP · Maximum 5 MB</small>

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                hidden
              />
            </label>

            {preview && (
              <div className="mc-cinema-preview">
                <img src={preview} alt="Movie banner preview" />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreview('');
                    if (fileRef.current) fileRef.current.value = '';
                  }}
                  title="Remove selected image"
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mc-form-actions">
          <button className="mc-primary-btn" type="submit" disabled={saving}>
            <Plus size={17} />
            {saving ? 'Saving...' : editingId ? 'Update Movie' : 'Add Movie'}
          </button>

          {editingId && (
            <button
              type="button"
              className="mc-secondary-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mc-section-heading mc-cinema-list-heading">
        <div>
          <h3>Movie List</h3>
          <p>{movies.length} movie(s) added</p>
        </div>
      </div>

      {loading ? (
        <p>Loading movies...</p>
      ) : movies.length === 0 ? (
        <div className="mc-data-card mc-cinema-empty">
          <ImageIcon size={35} />
          <p>No movies added yet.</p>
        </div>
      ) : (
        <div className="mc-cinema-grid">
          {movies.map(movie => (
            <div className="mc-data-card mc-cinema-card" key={movie.id}>
              {movie.banner_url ? (
                <img
                  className="mc-cinema-banner"
                  src={movie.banner_url}
                  alt={movie.movie_name}
                />
              ) : (
                <div className="mc-cinema-no-banner">
                  <Film size={35} />
                  <span>No Banner</span>
                </div>
              )}

              <div className="mc-cinema-details">
                <h3>{movie.movie_name}</h3>
                <p><strong>Theatre:</strong> {movie.theatre_name}</p>
                <p><strong>Show:</strong> {movie.show_time}</p>

                {movie.release_date && (
                  <p><strong>Release:</strong> {movie.release_date}</p>
                )}

                <div className="mc-cinema-actions">
                  <button
                    type="button"
                    className="mc-icon-btn"
                    onClick={() => editMovie(movie)}
                    title="Edit movie"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    className="mc-icon-btn mc-delete-btn"
                    onClick={() => deleteMovie(movie)}
                    title="Delete movie"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
