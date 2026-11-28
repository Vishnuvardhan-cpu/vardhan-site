
import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { RefreshCw, Image as ImageIcon } from 'lucide-react';

export default function AllWishes() {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadWishes();
  }, []);

  async function loadWishes() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('wishes')
      .select('id, title, category, message, image_url, image_urls, created_at')
      .order('created_at', { ascending: false });

    if (error) setError(error.message);
    else setWishes(data || []);

    setLoading(false);
  }

  return (
    <section className="mc-content">
      <div className="mc-section">
        <div className="mc-section-heading">
          <div>
            <h2>All Wishes & Posters</h2>
            <p>Browse all wishes published on ManaCity.</p>
          </div>

          <button className="mc-secondary-btn" onClick={loadWishes}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {error && <p className="mc-message mc-message-error">{error}</p>}

        {loading ? (
          <p className="mc-empty">Loading all wishes...</p>
        ) : (
          <>
            <div className="mc-wishes-count">
              <strong>{wishes.length}</strong> published wishes
            </div>

            <div className="mc-all-wishes-grid">
              {wishes.map(item => {
                const photos = item.image_urls?.length
                  ? item.image_urls
                  : item.image_url
                    ? [item.image_url]
                    : [];

                return (
                  <article className="mc-all-wish-card" key={item.id}>
                    {photos.length > 0 ? (
                      <div className="mc-wish-photos">
                        {photos.slice(0, 3).map((url, index) => (
                          <img
                            key={`${item.id}-${index}`}
                            src={url}
                            alt={`${item.title} ${index + 1}`}
                            loading="lazy"
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="mc-wish-no-photo">
                        <ImageIcon size={32} />
                        <span>No photos added</span>
                      </div>
                    )}

                    <div className="mc-all-wish-info">
                      <span className="mc-wish-category">
                        {item.category || 'General'}
                      </span>

                      <h3>{item.title}</h3>

                      {item.message && <p>{item.message}</p>}

                      <small>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : ''}
                      </small>
                    </div>
                  </article>
                );
              })}
            </div>

            {!wishes.length && (
              <div className="mc-empty">
                No wishes have been published yet.
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
