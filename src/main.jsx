import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/variables.css';
import './styles/global.css';
import './styles/pages.css';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './components/layout/LanguageContext';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import { initializeLanguage } from './utils/languageUtils';

// Initialize language before rendering
initializeLanguage();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>
    </LanguageProvider>
  </React.StrictMode>
);