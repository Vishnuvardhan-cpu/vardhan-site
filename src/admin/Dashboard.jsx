
import React from 'react';
import {
  Newspaper,
  Image,
  Store,
  Carrot,
  MapPin
} from 'lucide-react';

export default function Dashboard({ user, onNavigate }) {
  const cards = [
    { name: 'News Articles', description: 'newspaper', icon: Newspaper, page: 'News' },
    { name: 'Wishes & Posters', description: 'images', icon: Image, page: 'Wishes & Posters' },
    { name: 'Business Promotions', description: 'promotions', icon: Store, page: 'Business Promotions' },
    { name: 'Market Rates', description: 'vegetable prices', icon: Carrot, page: 'Market Rates' }
  ];

  return (
    <section className="mc-content">
      <div className="mc-welcome">
        <div>
          <span>ADMINISTRATION OVERVIEW</span>
          <h1>Welcome back, {user.name || 'Admin'}!</h1>
          <p>Manage everything happening in Palamaner from one place.</p>
        </div>
        <div className="mc-welcome-icon">మ</div>
      </div>

      <h3 className="mc-section-title">Website Management</h3>

      <div className="mc-stats">
        {cards.map(({ name, description, icon: Icon, page }) => (
          <button
            className="mc-stat-card"
            key={name}
            onClick={() => onNavigate(page)}
          >
            <div className="mc-stat-icon">
              <Icon size={22} />
            </div>
            <strong>{name}</strong>
            <small>Manage {description}</small>
            <span>Open section →</span>
          </button>
        ))}
      </div>

      <div className="mc-bottom-grid">
        <div className="mc-panel">
          <h3>Quick Actions</h3>
          <p>Choose a section to manage your city website.</p>

          <div className="mc-quick-actions">
            <button onClick={() => onNavigate('News')}>+ Add News</button>
            <button onClick={() => onNavigate('Wishes & Posters')}>+ Add Wish</button>
            <button onClick={() => onNavigate('Business Promotions')}>+ Add Promotion</button>
          </div>
        </div>

        <div className="mc-panel mc-city-panel">
          <MapPin size={23} />
          <h3>Palamaner City</h3>
          <p>Your current administration location</p>
          <span>Andhra Pradesh, India</span>
        </div>
      </div>
    </section>
  );
}
