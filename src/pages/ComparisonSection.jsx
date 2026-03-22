import React from 'react';
import { useTranslation } from 'react-i18next';
import './ComparisonSection.css';

const ComparisonSection = ({ positives, negatives }) => {
  const { t } = useTranslation();
  
  return (
    <div className="insights-container">
      <div className="positives-section">
        <h3>{t('analysis.positive')}</h3>
        <div className="chips-container">
          {Array.isArray(positives) && positives.length > 0 ? positives.map((item, index) => {
            const content = typeof item === 'object' && item !== null
              ? (item.clause_quote || item.explanation || JSON.stringify(item))
              : item;
            const tooltip = typeof item === 'object' && item !== null
              ? (item.explanation || item.clause_quote || JSON.stringify(item))
              : item;

            return (
              <div key={index} className="chip positive" title={tooltip}>
                <span className="chip-icon">✅</span>
                <span className="chip-text">{content.length > 30 ? `${content.substring(0, 30)}...` : content}</span>
              </div>
            );
          }) : <div className="no-data">{t('analysis.no_positives')}</div>}
        </div>
      </div>

      <div className="concerns-section">
        <h3>{t('analysis.concerns')}</h3>
        <div className="chips-container">
          {Array.isArray(negatives) && negatives.length > 0 ? negatives.map((item, index) => {
            const content = typeof item === 'object' && item !== null
              ? (item.clause_quote || item.explanation || JSON.stringify(item))
              : item;
            const tooltip = typeof item === 'object' && item !== null
              ? (item.explanation || item.clause_quote || JSON.stringify(item))
              : item;

            return (
              <div key={index} className="chip negative" title={tooltip}>
                <span className="chip-icon">⚠️</span>
                <span className="chip-text">{content.length > 30 ? `${content.substring(0, 30)}...` : content}</span>
              </div>
            );
          }) : <div className="no-data">{t('analysis.no_concerns')}</div>}
        </div>
      </div>
    </div>
  );
};

export default ComparisonSection;