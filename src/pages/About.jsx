
import React from 'react';
import './About.css';
import Iridescence from '../LandingBack/Iridescence';
import { useTranslation } from 'react-i18next';

function About() {
  const { t } = useTranslation();
  
  return (
    <div className="about-page">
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
      <section className="about-hero">
        <h1>{t('about.title')}</h1>
        <p className="about-subtitle">{t('about.description')}</p>
      </section>

      <section className="about-content">
        <div className="about-card">
          <h2>{t('about.whatIs')}</h2>
          <p>{t('about.whatIsContent')}</p>
        </div>

        <div className="about-card">
          <h2>{t('about.howItWorks')}</h2>
          <div className="feature-list">
            <div className="feature">
              <h3>{t('about.point1Title')}</h3>
              <p>{t('about.point1Content')}</p>
            </div>
            <div className="feature">
              <h3>{t('about.point2Title')}</h3>
              <p>{t('about.point2Content')}</p>
            </div>
            <div className="feature">
              <h3>{t('about.point3Title')}</h3>
              <p>{t('about.point3Content')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;