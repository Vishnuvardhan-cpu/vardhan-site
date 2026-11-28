
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

import './styles/global.css';
import './styles/home.css';
import './styles/news.css';
import './styles/admin.css';
import './styles/dashboard.css';

import './styles/market-rates.css';
import './styles/cinema.css';
import './styles/business-promotions.css';
import './styles/notices.css';
import './styles/all-wishes.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
