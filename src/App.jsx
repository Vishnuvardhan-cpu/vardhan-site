
import React, { useMemo, useState, useEffect } from 'react';
import Admin from './Admin';
import { supabase } from './supabase';

import {
  Search, MapPin, Menu, X, ChevronRight, ArrowUpRight,
  Gift, Newspaper, Store, Clapperboard, Carrot, Bell,
  CalendarDays, Heart, Megaphone, Clock3, Plus, Sparkles,
  TrendingUp, PartyPopper, Camera,
  MessageCircle, Phone, Image as ImageIcon
} from 'lucide-react';

const photos = {
  birthday: 'https://images.unsplash.com/photo-1530103862676-de8c9de9b7fa?auto=format&fit=crop&w=900&q=85',
  cake: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85',
  flowers: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=85',
  news: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=900&q=85',
  market: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85',
  cinema: 'https://images.unsplash.com/photo-1489599849927-2ee91c1f9c6?auto=format&fit=crop&w=900&q=85',
  shop: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=85',
  event: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=85'
};

const shortcuts = [
  { label: 'Photo Wishes', sub: 'Birthdays, festivals & more', icon: Gift, tone: 'pink', href: '#wishes' },
  { label: 'Local News', sub: 'What is happening nearby', icon: Newspaper, tone: 'blue', href: '#news' },
  { label: 'Market Rates', sub: 'Daily vegetable prices', icon: Carrot, tone: 'green', href: '#market' },
  { label: 'Movies & Shows', sub: 'Theatres and show times', icon: Clapperboard, tone: 'purple', href: '#cinema' },
  { label: 'Shops & Offers', sub: 'Discover local businesses', icon: Store, tone: 'orange', href: '#shops' },
  { label: 'Events & Notices', sub: 'Community announcements', icon: Bell, tone: 'cyan', href: '#events' }
];

function Heading({ kicker, title, link, href = '#contact' }) {
  return (
    <div className="section-head">
      <div>
        <span className="kicker">{kicker}</span>
        <h2>{title}</h2>
      </div>

      {link && (
        <a className="more-link" href={href}>
          {link}<ChevronRight size={16} />
        </a>
      )}
    </div>
  );
}

function PhotoCard({ item }) {
  const wishPhotos = item.image_urls?.length
    ? item.image_urls.slice(0, 3)
    : item.image_url
      ? [item.image_url]
      : [];

  return (
    <article className="wish-card">
      <div
        className="wish-photo"
        style={{
          display: 'grid',
          gridTemplateColumns: wishPhotos.length > 1
            ? `repeat(${wishPhotos.length}, minmax(0, 1fr))`
            : '1fr',
          minHeight: '190px',
          overflow: 'hidden'
        }}
      >
        {wishPhotos.length > 0 ? (
          wishPhotos.map((url, index) => (
            <img
              key={`${item.id}-${index}`}
              src={url}
              alt={`${item.title} photo ${index + 1}`}
              style={{
                width: '100%',
                height: '190px',
                objectFit: 'cover'
              }}
            />
          ))
        ) : (
          <div
            style={{
              gridColumn: '1 / -1',
              minHeight: '190px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '8px',
              background: 'rgba(255,255,255,0.06)'
            }}
          >
            <ImageIcon size={35} />
            <span>No photo available</span>
          </div>
        )}

        <span className="photo-tag">
          {(item.category || 'General').toUpperCase()}
        </span>

        <button className="heart-btn" aria-label="Like wish">
          <Heart size={17} />
        </button>
      </div>

      <div className="wish-content">
        <h3>{item.title}</h3>
        <p>{item.message || 'Warm wishes from ManaCity!'}</p>

        <div className="wish-footer">
          <span>
            {item.created_at
              ? new Date(item.created_at).toLocaleDateString()
              : 'ManaCity'}
          </span>

          <a href="#contact" aria-label="View wish">
            <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </article>
  );
}

function HomePage() {
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);

  // Market rates
  const [marketRates, setMarketRates] = useState([]);
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketError, setMarketError] = useState('');

  // News
  const [news, setNews] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState('');

  // Wishes
  const [publicWishes, setPublicWishes] = useState([]);
  const [wishesLoading, setWishesLoading] = useState(true);
  const [wishesError, setWishesError] = useState('');

  // Cinema
  const [cinemaMovies, setCinemaMovies] = useState([]);
  const [cinemaLoading, setCinemaLoading] = useState(true);
  const [cinemaError, setCinemaError] = useState('');

  // Business promotions
  const [businessPromotions, setBusinessPromotions] = useState([]);
  const [businessLoading, setBusinessLoading] = useState(true);
  const [businessError, setBusinessError] = useState('');

  useEffect(() => {
    loadPublicNews();
    loadPublicWishes();
    loadPublicCinema();
    loadPublicMarketRates();
    loadPublicBusinessPromotions();
  }, []);

  // Load news
  async function loadPublicNews() {
    setNewsLoading(true);
    setNewsError('');

    const { data, error } = await supabase
      .from('news')
      .select('id, title, content, image_url, created_at')
      .order('created_at', { ascending: false })
      .limit(6);

    if (error) {
      console.error('News error:', error.message);
      setNewsError(error.message);
      setNews([]);
    } else {
      setNews(data || []);
    }

    setNewsLoading(false);
  }

  // Load market rates
  async function loadPublicMarketRates() {
    setMarketLoading(true);
    setMarketError('');

    const { data, error } = await supabase
      .from('market_rates')
      .select('id, vegetable_name, price, updated_at')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Market rates error:', error.message);
      setMarketError(error.message);
      setMarketRates([]);
    } else {
      setMarketRates(data || []);
    }

    setMarketLoading(false);
  }

  // Load business promotions
  async function loadPublicBusinessPromotions() {
    setBusinessLoading(true);
    setBusinessError('');

    const { data, error } = await supabase
      .from('promotions')
      .select('id, business_name, description, image_url, start_date, end_date, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Business promotions error:', error.message);
      setBusinessError(error.message);
      setBusinessPromotions([]);
    } else {
      console.log('Business promotions received:', data);
      // Temporary test: display every returned promotion.
      // Date filtering will be added after confirming the data.
      setBusinessPromotions(data || []);
    }

    setBusinessLoading(false);
  }

  // Load wishes
  async function loadPublicWishes() {
    setWishesLoading(true);
    setWishesError('');

    const { data, error } = await supabase
      .from('wishes')
      .select('id, title, category, message, image_url, image_urls, created_at')
      .order('created_at', { ascending: false })
      .limit(12);

    if (error) {
      console.error('Wishes error:', error.message);
      setWishesError(error.message);
      setPublicWishes([]);
    } else {
      setPublicWishes(data || []);
    }

    setWishesLoading(false);
  }

  // Load cinema
  async function loadPublicCinema() {
    setCinemaLoading(true);
    setCinemaError('');

    const { data, error } = await supabase
      .from('cinema')
      .select('id, movie_name, theatre_name, show_time, banner_url, release_date')
      .order('movie_name', { ascending: true });

    if (error) {
      console.error('Cinema error:', error.message);
      setCinemaError(error.message);
      setCinemaMovies([]);
    } else {
      setCinemaMovies(data || []);
    }

    setCinemaLoading(false);
  }

  const shown = useMemo(
    () => shortcuts.filter(x =>
      `${x.label} ${x.sub}`.toLowerCase().includes(query.toLowerCase())
    ),
    [query]
  );

  return (
    <div className="app" id="top">

      {/* TOP BAR */}
      <div className="topline">
        <div className="wrap topline-inner">
          <span><MapPin size={13} /> PALAMANER, ANDHRA PRADESH</span>
          <span>Your town, always in the loop <i className="live-dot" /></span>
        </div>
      </div>

      {/* HEADER */}
      <header className="header">
        <div className="wrap header-inner">
          <a className="logo" href="#top">
            <span className="logo-mark">మ</span>
            <span className="logo-name">
              Mana<span>City</span>
              <small>PALAMANER • LOCAL LIFE</small>
            </span>
          </a>

          <nav className={menu ? 'nav open' : 'nav'}>
            <a href="#wishes" onClick={() => setMenu(false)}>Wishes</a>
            <a href="#news" onClick={() => setMenu(false)}>News</a>
            <a href="#market" onClick={() => setMenu(false)}>Market</a>
            <a href="#cinema" onClick={() => setMenu(false)}>Cinema</a>
            <a href="#shops" onClick={() => setMenu(false)}>Business</a>
          </nav>

          <a className="post-btn" href="#contact">
            <Plus size={16} /> Post on ManaCity
          </a>

          <button
            className="menu-toggle"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle navigation"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>

        {/* HERO */}
        <section className="hero">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="wrap hero-inner">
            <div className="hero-copy">
              <div className="hero-label">
                <span className="live-dot" />
                YOUR CITY. YOUR PEOPLE. YOUR STORIES.
              </div>

              <h1>Palamaner is<br />full of <span>stories.</span></h1>

              <p>
                Celebrate special moments, catch up on local news, check
                today's market rates and discover what's happening around you.
              </p>

              <div className="hero-actions">
                <a className="btn-primary" href="#explore">
                  Explore Palamaner <ArrowUpRight size={17} />
                </a>

                <a className="btn-ghost" href="#wishes">
                  <Gift size={16} /> Share a wish
                </a>
              </div>

              <div className="hero-trust">
                <span>
                  <span className="trust-icon"><ShieldCheckIcon /></span>
                  Made for our community
                </span>
                <span>Simple. Local. Useful.</span>
              </div>
            </div>

            <div className="hero-collage">
              <div className="collage-main">
                <img src={photos.event} alt="Community celebration" />
                <div className="collage-shade" />

                <div className="collage-caption">
                  <span className="caption-pill">
                    <Sparkles size={12} /> COMMUNITY HIGHLIGHT
                  </span>
                  <b>Little moments make a big town.</b>
                  <small>Discover what's happening in Palamaner</small>
                </div>
              </div>

              <div className="collage-float float-top">
                <span className="float-icon pink-bg"><PartyPopper size={18} /></span>
                <span>
                  <b>Share happiness</b>
                  <small>Photo wishes & greetings</small>
                </span>
              </div>

              <div className="collage-float float-bottom">
                <span className="float-icon green-bg"><TrendingUp size={18} /></span>
                <span>
                  <b>Stay updated</b>
                  <small>News, rates & local offers</small>
                </span>
              </div>

              <div className="collage-sticker">మన<br />ఊరు <span>♥</span></div>
            </div>
          </div>
        </section>

        {/* EXPLORE */}
        <section className="wrap explore-section" id="explore">
          <div className="explore-head">
            <div>
              <span className="kicker">ONE TOWN, MANY THINGS TO DISCOVER</span>
              <h2>What are you looking for?</h2>
              <p>Pick a section. Everything is just one tap away.</p>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search wishes, news, shops..."
              />
            </div>
          </div>

          <div className="shortcut-grid">
            {shown.map(({ label, sub, icon: Icon, tone, href }) => (
              <a className={`shortcut ${tone}`} href={href} key={label}>
                <span className="shortcut-icon"><Icon size={22} /></span>
                <span className="shortcut-copy">
                  <b>{label}</b>
                  <small>{sub}</small>
                </span>
                <span className="shortcut-arrow">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            ))}

            {shown.length === 0 && <p>No sections found. Try another search.</p>}
          </div>
        </section>

        {/* WISHES */}
        <section className="section-wrap wishes-wrap" id="wishes">
          <div className="wrap">
            <Heading
              kicker="MAKE SOMEONE SMILE"
              title="Photo wishes & celebrations"
              link="View all wishes"
              href="#wishes"
            />

            {wishesLoading ? (
              <p>Loading latest wishes...</p>
            ) : wishesError ? (
              <div className="mc-panel">
                <p>Unable to load wishes right now.</p>
                <small>{wishesError}</small>
              </div>
            ) : publicWishes.length === 0 ? (
              <div className="mc-panel">
                <Gift size={35} />
                <h3>No wishes published yet.</h3>
                <p>New birthday wishes and celebrations will appear here.</p>
              </div>
            ) : (
              <div className="wish-grid">
                {publicWishes.map(item => (
                  <PhotoCard item={item} key={item.id} />
                ))}
              </div>
            )}

            <div className="wish-cta">
              <div className="wish-cta-icon">
                <Camera size={23} />
              </div>

              <div>
                <b>Your special day deserves a special post.</b>
                <p>
                  Upload a photo, add your message and let the whole town
                  celebrate with you.
                </p>
              </div>

              <a href="#contact" className="cta-light">
                Create a photo wish <ChevronRight size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* NEWS */}
        <section className="section-wrap news-wrap" id="news">
          <div className="wrap">
            <Heading
              kicker="THE LATEST FROM YOUR TOWN"
              title="Palamaner in the news"
              link="All local updates"
              href="#news"
            />

            {newsLoading ? (
              <div className="news-feature-grid">
                <div className="news-feature">
                  <img src={photos.news} alt="Local news" />
                  <div className="news-overlay">
                    <span className="news-pill">PLEASE WAIT</span>
                    <h3>Loading latest news...</h3>
                    <p>Fetching the latest updates from Palamaner.</p>
                  </div>
                </div>
              </div>
            ) : newsError ? (
              <div className="mc-panel">
                <p>Unable to load news at the moment.</p>
                <small>{newsError}</small>
              </div>
            ) : news.length === 0 ? (
              <div className="news-feature-grid">
                <article className="news-feature">
                  <img src={photos.news} alt="Local news" />
                  <div className="news-overlay">
                    <span className="news-pill">COMMUNITY UPDATE</span>
                    <h3>No news updates yet.</h3>
                    <p>New Palamaner updates will appear here when published.</p>
                  </div>
                </article>
              </div>
            ) : (
              <div className="news-feature-grid">
                <article className="news-feature">
                  <img
                    src={news[0].image_url || photos.news}
                    alt="Latest Palamaner news"
                  />

                  <div className="news-overlay">
                    <span className="news-pill">LATEST UPDATE</span>
                    <h3>{news[0].title}</h3>
                    <p>{news[0].content}</p>
                    <small>{new Date(news[0].created_at).toLocaleString()}</small>
                  </div>
                </article>

                <div className="news-side">
                  {news.slice(1).map(item => (
                    <article className="news-small" key={item.id}>
                      <span className="news-small-icon blue-bg">
                        <Newspaper size={20} />
                      </span>

                      <div>
                        <span className="kicker">PALAMANER NEWS</span>
                        <h3>{item.title}</h3>
                        <p>{item.content}</p>
                        <small>{new Date(item.created_at).toLocaleDateString()}</small>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* MARKET RATES */}
        <section className="section-wrap market-wrap" id="market">
          <div className="wrap market-layout">
            <div className="market-intro">
              <span className="kicker">KNOW BEFORE YOU SHOP</span>
              <h2>Today's market<br /><span>at a glance.</span></h2>

              <p>
                Quickly check everyday vegetable prices and plan your market
                visit. Rates are updated by the ManaCity team.
              </p>

              <div className="market-source">
                <span className="source-pulse" />
                Live updates from Palamaner market
              </div>

              <a href="#contact" className="btn-primary">
                See market updates <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="market-card">
              <div className="market-card-head">
                <div>
                  <span className="kicker">PALAMANER MARKET</span>
                  <h3>Vegetable price board</h3>
                </div>

                <span className="market-date">
                  <CalendarDays size={13} /> Daily
                </span>
              </div>

              <div className="market-banner">
                <img src={photos.market} alt="Fresh vegetables at market" />
                <div>
                  <b>Fresh from the market</b>
                  <small>Daily prices in one simple list</small>
                </div>
              </div>

              <div className="rate-list">
                {marketLoading ? (
                  <p>Loading market rates...</p>
                ) : marketError ? (
                  <div>
                    <p>Unable to load market rates.</p>
                    <small>{marketError}</small>
                  </div>
                ) : marketRates.length === 0 ? (
                  <p>No market rates available yet.</p>
                ) : (
                  marketRates.map(item => (
                    <div className="rate-row" key={item.id}>
                      <span className="rate-emoji">🥬</span>
                      <b>{item.vegetable_name}</b>
                      <strong>₹{item.price}</strong>
                      <small>per kg</small>
                    </div>
                  ))
                )}
              </div>

              <div className="rate-foot">
                Prices are subject to change. Please check the latest update.
              </div>
            </div>
          </div>
        </section>

        {/* CINEMA */}
        <section className="section-wrap cinema-wrap" id="cinema">
          <div className="wrap">
            <Heading
              kicker="MAKE A PLAN"
              title="Movies & shows"
              link="All show listings"
              href="#cinema"
            />

            {cinemaLoading ? (
              <div className="mc-panel">Loading latest movies...</div>
            ) : cinemaError ? (
              <div className="mc-panel">
                <p>Unable to load cinema listings.</p>
                <small>{cinemaError}</small>
              </div>
            ) : cinemaMovies.length === 0 ? (
              <div className="mc-panel">
                <Clapperboard size={35} />
                <h3>No movies added yet.</h3>
                <p>New movie banners and show timings will appear here.</p>
              </div>
            ) : (
              <div className="public-cinema-grid">
                {cinemaMovies.map(movie => (
                  <article className="public-movie-card" key={movie.id}>
                    {movie.banner_url ? (
                      <img
                        className="public-movie-banner"
                        src={movie.banner_url}
                        alt={movie.movie_name}
                      />
                    ) : (
                      <div className="public-movie-no-banner">
                        <Clapperboard size={38} />
                        <span>Movie Poster</span>
                      </div>
                    )}

                    <div className="public-movie-content">
                      <span className="public-movie-tag">NOW SHOWING</span>
                      <h3>{movie.movie_name}</h3>

                      <p>
                        <MapPin size={15} />
                        {movie.theatre_name}
                      </p>

                      <p>
                        <Clock3 size={15} />
                        {movie.show_time}
                      </p>

                      {movie.release_date && (
                        <small>
                          Release Date: {
                            new Date(movie.release_date + 'T00:00:00').toLocaleDateString()
                          }
                        </small>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* BUSINESS PROMOTIONS - LIVE FROM SUPABASE */}
        <section className="section-wrap shops-wrap" id="shops">
          <div className="wrap">
            <Heading
              kicker="GIVE LOCAL BUSINESSES THE SPOTLIGHT"
              title="Good things, close to home"
              link="Explore all businesses"
              href="#shops"
            />

            {businessLoading ? (
              <div className="mc-panel">
                Loading local business promotions...
              </div>
            ) : businessError ? (
              <div className="mc-panel">
                <Store size={35} />
                <h3>Unable to load business promotions.</h3>
                <small>{businessError}</small>
              </div>
            ) : businessPromotions.length === 0 ? (
              <div className="mc-panel">
                <Store size={35} />
                <h3>No business promotions found.</h3>
                <p>
                  No records were returned from the promotions table.
                </p>
              </div>
            ) : (
              <div className="shop-grid">
                {businessPromotions.map(item => (
                  <article className="shop-card" key={item.id}>
                    <img
                      src={item.image_url || photos.shop}
                      alt={item.business_name || 'Local business'}
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = photos.shop;
                      }}
                    />

                    <div className="shop-card-body">
                      <span className="shop-tag green-tag">
                        BUSINESS PROMOTION
                      </span>

                      <h3>{item.business_name || 'Local business'}</h3>

                      <p>
                        {item.description || 'Discover this local business promotion.'}
                      </p>

                      {item.end_date && (
                        <small>
                          Valid until: {
                            new Date(item.end_date + 'T00:00:00').toLocaleDateString()
                          }
                        </small>
                      )}

                      <a href="#contact">
                        Contact ManaCity <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="business-banner">
              <div className="business-banner-icon">
                <Megaphone size={25} />
              </div>

              <div>
                <span className="kicker">ARE YOU A LOCAL BUSINESS OWNER?</span>
                <h3>Put your business in front of Palamaner.</h3>
                <p>
                  Promote your shop, offer, event or service with a simple paid listing.
                </p>
              </div>

              <a href="#contact" className="cta-light">
                Promote your business <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>

        {/* EVENTS */}
        <section className="section-wrap events-wrap" id="events">
          <div className="wrap events-grid">
            <div>
              <span className="kicker">A CONNECTED COMMUNITY</span>
              <h2>What's happening<br />around <span>our town?</span></h2>

              <p>
                Festival greetings, public notices, school events, local
                programmes and helpful updates shared by the community.
              </p>

              <a href="#contact" className="btn-primary">
                Share an update <ArrowUpRight size={16} />
              </a>
            </div>

            <div className="event-cards">
              <div className="event-tile tile-purple">
                <span><Bell size={19} /></span>
                <div>
                  <b>Public notices</b>
                  <small>Useful information for residents</small>
                </div>
                <ChevronRight size={17} />
              </div>

              <div className="event-tile tile-orange">
                <span><PartyPopper size={19} /></span>
                <div>
                  <b>Festivals & celebrations</b>
                  <small>Share greetings and community moments</small>
                </div>
                <ChevronRight size={17} />
              </div>

              <div className="event-tile tile-blue">
                <span><CalendarDays size={19} /></span>
                <div>
                  <b>Local events</b>
                  <small>What's on this week in Palamaner</small>
                </div>
                <ChevronRight size={17} />
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-band" id="contact">
          <div className="wrap contact-inner">
            <div>
              <span className="kicker">LET'S MAKE PALAMANER MORE CONNECTED</span>
              <h2>Have something to share?</h2>
              <p>
                Post a wish, submit a local update or promote your business on ManaCity.
              </p>
            </div>

            <a className="btn-primary" href="mailto:hello@manacity.in">
              <MessageCircle size={17} /> Contact ManaCity
            </a>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="wrap footer-main">
          <div className="footer-brand">
            <a className="logo" href="#top">
              <span className="logo-mark">మ</span>
              <span className="logo-name">
                Mana<span>City</span>
                <small>PALAMANER • LOCAL LIFE</small>
              </span>
            </a>

            <p>
              Your town. Your people. Your stories. A friendly place for everything local.
            </p>
          </div>

          <div className="footer-links">
            <b>Explore</b>
            <a href="#wishes">Photo wishes</a>
            <a href="#news">Local news</a>
            <a href="#market">Market rates</a>
            <a href="#cinema">Movies & shows</a>
          </div>

          <div className="footer-links">
            <b>Community</b>
            <a href="#shops">Local businesses</a>
            <a href="#events">Events & notices</a>
            <a href="#contact">Post an update</a>
            <a href="#contact">Advertise with us</a>
          </div>

          <div className="footer-contact">
            <b>Made for Palamaner</b>
            <p>
              Local information, shared with care. Listings and promotions
              will be updated by the ManaCity team.
            </p>

            <a href="mailto:hello@manacity.in">
              <Phone size={14} /> Get in touch
            </a>
          </div>
        </div>

        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} ManaCity Palamaner</span>
          <span>Made with ♥ for our town</span>
        </div>
      </footer>

      {/* MOBILE NAVIGATION */}
      <nav className="mobile-bottom">
        <a href="#top"><span>⌂</span>Home</a>
        <a href="#wishes"><Gift size={18} />Wishes</a>
        <a href="#news"><Newspaper size={18} />News</a>
        <a href="#market"><Carrot size={18} />Rates</a>
        <a href="#shops"><Store size={18} />Shops</a>
      </nav>

    </div>
  );
}

function ShieldCheckIcon() {
  return <span className="shield-check">✓</span>;
}

export default function App() {
  return window.location.pathname.replace(/\/+$/, '') === '/admin'
    ? <Admin />
    : <HomePage />;
}
