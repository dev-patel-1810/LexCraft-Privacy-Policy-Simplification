import { useContext, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LanguageContext } from '../components/layout/LanguageContext';
import Iridescence from '../LandingBack/Iridescence';
import './Summary.css';
import { t } from 'i18next';

function Summary({ analysis }) {
  const { language } = useContext(LanguageContext);
  const location = useLocation();
  const navigate = useNavigate();
  const { summary } = location.state || {};
  const [enhancedSummary, setEnhancedSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (summary) {
      fetchEnhancedSummary();
    }
  }, [summary]);
  const fetchEnhancedSummary = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/enhance-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalSummary: summary.summary,
          positives: summary.positives,
          negatives: summary.negatives,
          key_highlights: summary.key_highlights,
          recommendation: summary.recommendation,
          language: language.toLowerCase() // Ensure lowercase language code
        })
      });
  
      if (!response.ok) {
        throw new Error('Failed to enhance summary');
      }
  
      const data = await response.json();
      setEnhancedSummary(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!summary) {
    return (
      <div className="summary-page">
        <div className="error-message">
          <h2>{t('summary.no_data')}</h2>
          <p>{t('summary.try')}</p>
          <button onClick={() => navigate('/')} className="back-btn">
            {t('summary.back')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="summary-page">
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
      <div className="summary-header">
        <h1>{summary.appName}</h1>
        <span className={`risk-level ${summary.recommendation.overall_risk_level}`}>
          {summary.recommendation.overall_risk_level.toUpperCase()} RISK
        </span>
      </div>

      <div className="summary-content">
        <section className="highlights-section">
          <h2>{t('summary.highlight')}</h2>
          <ul className="highlights-list">
            {isLoading ? (
              <div className="loading-points">Loading highlights...</div>
            ) : (
              enhancedSummary?.highlights.map((highlight, index) => (
                <li key={index}>
                  <span className="point-number">{index + 1}.</span>
                  {highlight}
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="recommendations-section">
          <h2>{t('summary.recommendations')}</h2>
          <ul className="action-list">
            {isLoading ? (
              <div className="loading-points">Loading recommendations...</div>
            ) : (
              enhancedSummary?.recommendations.map((rec, index) => (
                <li key={index}>
                  <span className="point-number">{index + 1}.</span>
                  {rec}
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      <div className="summary-actions">
  <button onClick={() => navigate('/documents')} className="back-btn">
    {t('summary.back_btn')}
  </button>
</div>
    </div>
  );
}

export default Summary;