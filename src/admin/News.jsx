
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';

export default function News({ user }) {
  const [news, setNews] = useState([]);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadNews();
  }, [user]);

  async function loadNews() {
    if (!user?.cityId) return;

    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('news')
      .select('*')
      .eq('city_id', user.cityId)
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setNews(data || []);
    }

    setLoading(false);
  }

  async function addNews(e) {
    e.preventDefault();

    if (!user?.cityId) {
      setError('Your admin profile has no city assigned.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    const { error } = await supabase
      .from('news')
      .insert([{
        city_id: user.cityId,
        title: newsTitle,
        content: newsContent
      }]);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setNewsTitle('');
    setNewsContent('');
    setMessage('News published successfully!');

    await loadNews();
  }

  return (
    <section className="mc-content">
      <div className="mc-panel">
        <h3>Add New News</h3>
        <p>Create a news update for Palamaner residents.</p>

        <form onSubmit={addNews} className="mc-news-form">
          <label>News Title</label>
          <input
            type="text"
            value={newsTitle}
            onChange={e => setNewsTitle(e.target.value)}
            placeholder="Enter news headline"
            required
          />

          <label>News Description</label>
          <textarea
            value={newsContent}
            onChange={e => setNewsContent(e.target.value)}
            placeholder="Enter complete news details"
            rows="5"
            required
          />

          {error && <p className="admin-error">{error}</p>}
          {message && <p className="mc-news-success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Publish News'}
          </button>
        </form>
      </div>

      <div className="mc-panel mc-news-list">
        <h3>Published News</h3>

        {loading && <p>Loading news...</p>}

        {!loading && news.length === 0 && (
          <p>No news available yet. Add your first news update above.</p>
        )}

        {news.map(item => (
          <div className="mc-news-item" key={item.id}>
            <strong>{item.title}</strong>
            <p>{item.content}</p>
            <small>{new Date(item.created_at).toLocaleString()}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
