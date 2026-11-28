
import React, { useState } from 'react';
import { supabase } from '../supabase';

import {
  LayoutDashboard,
  Newspaper,
  Image,
  Store,
  Carrot,
  Clapperboard,
  Users,
  Settings,
  LogOut,
  Menu,
  MapPin,
  Megaphone,
  Images
} from 'lucide-react';

import Dashboard from './Dashboard';
import News from './News';
import Wishes from './Wishes';
import MarketRates from './MarketRates';
import Cinema from './Cinema';
import BusinessPromotions from './BusinessPromotions';
import Notices from './Notices';
import AllWishes from './AllWishes';
import Administrators from './Administrators';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'News', icon: Newspaper },
  { name: 'Wishes & Posters', icon: Image },
  { name: 'View All Wishes', icon: Images },
  { name: 'Business Promotions', icon: Store },
  { name: 'Market Rates', icon: Carrot },
  { name: 'Cinema', icon: Clapperboard },
  { name: 'Notices & Announcements', icon: Megaphone },
  { name: 'Administrators', icon: Users },
  { name: 'Settings', icon: Settings }
];

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (loginError) {
      setError(loginError.message);
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('full_name, role, city_id')
      .eq('id', data.user.id)
      .single();

    if (
      profileError ||
      !profile ||
      !['admin', 'super_admin'].includes(profile.role)
    ) {
      await supabase.auth.signOut();
      setError(profileError?.message || 'Admin permission denied.');
      setLoading(false);
      return;
    }

    setUser({
      id: data.user.id,
      email: data.user.email,
      name: profile.full_name,
      role: profile.role,
      cityId: profile.city_id
    });

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setPassword('');
    setActive('Dashboard');
  }

  function renderPage() {
    switch (active) {
      case 'Dashboard':
        return <Dashboard user={user} onNavigate={setActive} />;

      case 'News':
        return <News user={user} />;

      case 'Wishes & Posters':
        return <Wishes user={user} />;

      case 'View All Wishes':
        return <AllWishes user={user} />;

      case 'Market Rates':
        return <MarketRates user={user} />;

      case 'Cinema':
        return <Cinema user={user} />;

      case 'Business Promotions':
        return <BusinessPromotions user={user} />;

      case 'Notices & Announcements':
        return <Notices user={user} />;

      case 'Administrators':
        return <Administrators user={user} />;

      default:
        return (
          <section className="mc-content">
            <div className="mc-panel mc-placeholder">
              <h2>{active}</h2>
              <p>This section will be developed separately.</p>
            </div>
          </section>
        );
    }
  }

  if (!user) {
    return (
      <div className="admin-page">
        <div className="admin-card">
          <div className="admin-logo">మ</div>

          <h1>Mana<span>City</span></h1>

          <p className="admin-subtitle">
            PALAMANER ADMINISTRATION
          </p>

          <h2>Welcome back</h2>

          <p className="admin-description">
            Sign in to manage your city website.
          </p>

          <form onSubmit={login}>
            <label>Email address</label>

            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />

            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            {error && (
              <p className="admin-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in to Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mc-admin">

      <aside className={`mc-sidebar ${sidebarOpen ? 'open' : ''}`}>

        <div className="mc-brand">
          <div className="mc-brand-icon">మ</div>

          <div>
            <strong>ManaCity</strong>
            <small>ADMIN PANEL</small>
          </div>
        </div>

        <div className="mc-city">
          <MapPin size={17} />

          <div>
            <strong>Palamaner</strong>
            <small>Andhra Pradesh</small>
          </div>
        </div>

        <p className="mc-menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={active === item.name ? 'active' : ''}
                onClick={() => {
                  setActive(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="mc-sidebar-bottom">

          <div className="mc-user">
            <div className="mc-avatar">
              {(user.name || user.email)
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="mc-user-info">
              <strong>
                {user.name || 'Administrator'}
              </strong>

              <small>
                {user.role.replace('_', ' ')}
              </small>
            </div>
          </div>

          <button className="mc-logout" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>

        </div>
      </aside>

      <main className="mc-main">

        <header className="mc-topbar">

          <button
            className="mc-mobile-menu"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={22} />
          </button>

          <div>
            <h2>{active}</h2>
            <p>Manage your ManaCity website</p>
          </div>

          <div className="mc-top-user">
            <span className="mc-online"></span>
            {user.name || user.email}
          </div>

        </header>

        {renderPage()}

      </main>
    </div>
  );
}
