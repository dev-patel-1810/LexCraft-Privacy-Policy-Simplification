import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';

function Home() {
  const { t } = useTranslation();
  
  return (
    <div className="home-page">
 <Iridescence
  color={[0.89, 0.93, 0.98]} // Whiter base with slightly enhanced blue channel
  speed={0.1}
  amplitude={0.02}
  mouseReact={false}
  style={{
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    zIndex: -1,
    opacity: 0.15,                     // Very subtle effect
    backgroundColor: '#e8eef1',       // Clean soft white
    filter: 'blur(60px) saturate(1)'  // No oversaturation
  }}
/>
      <section className="hero">
        <h1>{t('home.welcome')}</h1>
        <p>{t('home.content')}</p>
        <Link to="/auth" className="cta-button">{t('home.getStarted')}</Link>
      </section>

      <section className="features">
        <div className="feature-cards">
          <div className="feature-card">
            <h3>{t('features.feature1Title')}</h3>
            <p>{t('features.feature2Content')}</p>
          </div>
          <div className="feature-card">
            <h3>{t('features.feature2Title')}</h3>
            <p>{t('features.feature2Content')}</p>
          </div>
          <div className="feature-card">
            <h3>{t('features.feature3Title')}</h3>
            <p>{t('features.feature3Content')}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;