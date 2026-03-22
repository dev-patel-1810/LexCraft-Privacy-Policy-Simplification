import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import './Analysis.css';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './KeyHighlight.css';
import KeyHighlight from './KeyHighlight';
import ComparisonSection from './ComparisonSection';
import Recommendations from './Recommendations';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';
import { t } from 'i18next';

// Accordion Component
const Accordion = ({ title, content }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={`accordion ${isOpen ? 'open' : ''}`}>
      <div className="accordion-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="header-content">
          {typeof title === 'string' ? (
            <span className="title-text">{title}</span>
          ) : (
            title
          )}
        </div>
        <span className={`accordion-icon ${isOpen ? 'open' : ''}`}>
          {isOpen ? '▼' : '▶'}
        </span>
      </div>
      <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
        {content}
      </div>
    </div>
  );
};

const getScoreboardData = (analysis) => {
  if (!analysis) {
    console.log('Analysis object is null or undefined');
    return { data: [], averageScore: 0 };
  }
  
  const scores = analysis?.policyScores || {};
  
  const validateScore = (score) => {
    if (score === undefined || score === null) {
      console.log('Missing score value');
      return 0;
    }
    
    const num = Number(score);
    if (isNaN(num)) {
      console.log('Invalid score value:', score);
      return 0;
    }
    
    return Math.min(Math.max(num, 0), 100);
  };

  const data = [
    {
      subject: t('analysis.transparency'),
      score: validateScore(scores.transparency),
      fullMark: 100,
    },
    {
      subject: t('analysis.user_ontrol'),
      score: validateScore(scores.control),
      fullMark: 100,
    },
    {
      subject: t('analysis.simplicity'),
      score: validateScore(scores.simplicity),
      fullMark: 100,
    },
    {
      subject: t('analysis.compliance'),
      score: validateScore(scores.compliance),
      fullMark: 100,
    },
    {
      subject: t('analysis.risk_level'),
      score: validateScore(scores.riskLevel),
      fullMark: 100,
    },
  ];

  return data;
};

const Analysis = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysis } = location.state || {};
  const [error, setError] = useState(null);
  const [isStoring, setIsStoring] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();

  const handleViewSummary = async () => {
    if (!user || !user.username) {
      setError(t('User not authenticated. Please log in.'));
      return;
    }
    
    setIsStoring(true);
    setError(null);
    
    try {
      const tokenParts = user.token.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      const userId = payload.userId;

      const response = await fetch('http://localhost:5000/api/store-analysis', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          appName: analysis.appName,
          fullAnalysis: analysis,
          userId: userId,
          briefSummary: analysis.summary,
          riskLevel: analysis.recommendation.overall_risk_level.toLowerCase(),
          keyPoints: [
            ...analysis.positives,
            ...analysis.negatives
          ]
        })
      });

      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(responseData.error || 'Failed to store analysis');
      }

      navigate('/documents');
    } catch (error) {
      console.error('Server Error:', error);
      setError('Failed to store analysis. Please try again.');
    } finally {
      setIsStoring(false);
    }
  };

  return (
    
    <div className="analysis-page">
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
      <div className="analysis-header">
        <h1>{analysis?.appName || t('analysis.title')}</h1>
<span 
    className={`risk-level ${analysis?.recommendation?.overall_risk_level || 'medium'}`}>
    {t(`analysis.risk_levels.${analysis?.recommendation?.overall_risk_level?.toLowerCase() || 'unknown'}`)}
</span>
      </div>

      {error && <div className="error-message">{error}</div>}

      <section className="policy-summary">
        <div className="summary-container">
          <div className="insight-cards">
            {analysis?.summary ? (
              <div className="insight-card">
                <div className="insight-card-header">
                  <h3>{t('analysis.policy_overview')}</h3>
                </div>
                <div className="insight-card-content">
                  <p>{analysis.summary}</p>
                </div>
              </div>
            ) : (
              <p>{t('analysis.no_insights')}</p>
            )}
          </div>
          <div className="pie-chart-container">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={[
                    { name: t('analysis.positive'), value: (analysis?.positives?.length || 0) },
                    { name: t('analysis.concerns'), value: (analysis?.negatives?.length || 0) }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#4CAF50" />
                  <Cell fill="#ff4444" />
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} ${t('analysis.items')}`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <div className="performance-comparison-container">
        <section className="comparison-section">
          <ComparisonSection 
            positives={analysis?.positives} 
            negatives={analysis?.negatives} 
          />
        </section>
        <section className="visual-scoreboard">
          <div className="radar-chart">
            <RadarChart 
              width={500} 
              height={400} 
              data={getScoreboardData(analysis)}
              style={{ margin: '0 auto' }}
            >
              <PolarGrid gridType="circle" stroke="#e0e0e0" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ 
                  fill: '#333',
                  fontSize: 14,
                  fontWeight: 500
                }}
                stroke="#8884d8"
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]}
                tick={{ display: 'none' }}
                axisLine={{ stroke: '#8884d8' }}
                tickCount={6}
              />
              <Radar 
                name={`${t('analysis.policy_score')}: ${Math.round(
                  getScoreboardData(analysis).reduce((acc, item) => acc + item.score, 0) / 5
                )}%`}
                dataKey="score" 
                stroke={analysis?.recommendation?.overall_risk_level === 'high' ? '#ff4444' : 
                       analysis?.recommendation?.overall_risk_level === 'medium' ? '#ffaa00' : 
                       '#4CAF50'}
                fill={analysis?.recommendation?.overall_risk_level === 'high' ? '#ff4444' : 
                     analysis?.recommendation?.overall_risk_level === 'medium' ? '#ffaa00' : 
                     '#4CAF50'}
                fillOpacity={0.6}
              />
              <Tooltip 
                formatter={(value) => [`${value}%`, t('analysis.score')]}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #4CAF50',
                  borderRadius: '8px',
                  padding: '10px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              />
              <Legend 
                wrapperStyle={{
                  paddingTop: '20px',
                  fontSize: '14px',
                  fontWeight: 500
                }}
              />
            </RadarChart>
          </div>
          <div className="score-categories">
            <div className="score-category high">
              <span className="dot"></span>
              <span>{t('analysis.score_categories.high')}</span>
            </div>
            <div className="score-category medium">
              <span className="dot"></span>
              <span>{t('analysis.score_categories.medium')}</span>
            </div>
            <div className="score-category low">
              <span className="dot"></span>
              <span>{t('analysis.score_categories.low')}</span>
            </div>
          </div>
        </section>
      </div>

      <section className="key-highlights-container">
        <h2>{t('analysis.key_highlights')}</h2>
        {analysis?.key_highlights?.map((highlight, index) => (
          <KeyHighlight 
            key={index}
            highlight={highlight}
          />
        )) || <p className="no-highlights">{t('analysis.no_highlights')}</p>}
      </section>

      <Recommendations recommendations={analysis?.recommendation} />

      <div className="analysis-actions">
        <button
          onClick={handleViewSummary}
          className="view-summary-btn"
          disabled={isStoring || !user}
        >
          {isStoring ? t('analysis.storing') : !user ? t('analysis.please_login') : t('analysis.store_summary')}
        </button>
        <button onClick={() => navigate('/')} className="back-btn">
          {t('analysis.back_to_home')}
        </button>
      </div>
    </div>
  );
};

export default Analysis;