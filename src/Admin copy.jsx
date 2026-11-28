
import React, { useState } from 'react';
import { supabase } from './supabase';

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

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

    const { data: profile, error: profileError } =
      await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', data.user.id)
        .single();

    if (profileError || !profile ||
    !['admin', 'super_admin'].includes(profile.role)) {
  console.error('Profile lookup error:', profileError);
  console.log('Profile data:', profile);

  await supabase.auth.signOut();

  setError(
    profileError
      ? `Profile error: ${profileError.message}`
      : `Permission denied. Role found: ${profile?.role || 'No profile'}`
  );

  setLoading(false);
  return;
}

    setUser({
      email: data.user.email,
      name: profile.full_name,
      role: profile.role
    });

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setPassword('');
  }

  return (
    <div className="admin-page">
      <div className="admin-card">
        <div className="admin-logo">మ</div>
        <h1>Mana<span>City</span></h1>
        <p className="admin-subtitle">PALAMANER ADMINISTRATION</p>

        {!user ? (
          <>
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

              {error && <p className="admin-error">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in to Dashboard'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>Welcome, {user.name || user.email}</h2>
            <p className="admin-description">
              You are signed in as {user.role.replace('_', ' ')}.
            </p>

            <div className="admin-welcome">
              <h3>ManaCity Admin Dashboard</h3>
              <p>Your login and admin permissions are verified.</p>
              <p>Content management features are coming next.</p>
            </div>

            <button onClick={logout}>Sign out</button>
          </>
        )}
      </div>
    </div>
  );
}
