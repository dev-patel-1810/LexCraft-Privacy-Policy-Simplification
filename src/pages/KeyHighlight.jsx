import React, { useState } from 'react';
import './KeyHighlight.css';

const KeyHighlight = ({ highlight }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getSentimentIcon = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case 'positive':
        return '✅';
      case 'negative':
        return '⚠️';
      default:
        return '📌';
    }
  };
  const getRiskLevel = (description, highlight = {}) => {
    if (!description) return 'unknown';
  
    const lowerDesc = description.toLowerCase();
    const title = highlight?.title?.toLowerCase() || '';
  
    // More flexible keyword matching - Define this before using it
    const keywordMatch = (keyword, text) => {
      const regex = new RegExp(keyword.replace(/\s+/g, '\\s*'), 'i');
      return text.match(regex);
    };
  
    // Initialize score and matchedKeywords before using them
    let score = 0;
  let matchedKeywords = [];

  // Expanded high risk keywords with variations and context
  const highRiskKeywords = [
    'collects sensitive',
    'shares personal',
    'tracks your',
    'third party',
    'third-party',
    'data sharing',
    'location tracking',
    'location information',
    'location data',
    'biometric',
    'financial information',
    'sells your data',
    'personal information',
    'data collection',
    'monitoring',
    'surveillance',
    'data breach',
    'unauthorized access',
    'profiling',
    'data from other sites',
    'tracking across',
    'behavioral tracking',
    'targeted advertising',
    'data retention',
    'device information',
    'device attributes',
    'device operations',
    'device identifiers',
    'device signals',
    'network connections',
    'array of information',
    'wide array',
    'information from your device',
    'collects information',
    'collects data',
    'data gathering',
    'information gathering',
    'data transfer',
    'transferred',
    'transmitted',
    'cross-border',
    'across countries',
    'outside of',
    'other countries',
    'international transfer',
    'data processing',
    'processed in',
    'stored in',
    'data storage',
    'international storage',
    'global processing',
    'worldwide'
  ];

  // Add medium risk keywords
  const mediumRiskKeywords = [
    'cookies',
    'analytics',
    'advertising',
    'marketing',
    'preferences',
    'customization',
    'personalization',
    'improve services',
    'service improvement',
    'user experience',
    'usage data',
    'usage information',
    'device type',
    'browser type',
    'operating system',
    'ip address',
    'log data',
    'session data',
    'temporary storage',
    'cached data'
  ];

  // Add low risk keywords
  const lowRiskKeywords = [
    'encrypted',
    'secured',
    'protected',
    'anonymized',
    'pseudonymized',
    'user control',
    'opt-out',
    'opt out',
    'delete data',
    'data deletion',
    'privacy settings',
    'privacy controls',
    'user choice',
    'user consent',
    'minimal data',
    'limited collection',
    'necessary data',
    'essential data',
    'security measures',
    'data protection'
  ];


  if ((lowerDesc.includes('transfer') || lowerDesc.includes('transmitted') || 
       lowerDesc.includes('stored') || lowerDesc.includes('processed')) && 
      (lowerDesc.includes('countries') || lowerDesc.includes('united states') || 
       lowerDesc.includes('outside of'))) {
    score += 5;
  }

  // Title-based scoring for data transfer
  if (title.includes('transfer') || title.includes('processing')) {
    score += 3;
  }

  // Enhanced scoring for data collection
  if (lowerDesc.includes('array of') && lowerDesc.includes('information')) {
    score += 5;
  }
  if (lowerDesc.includes('device') && 
      (lowerDesc.includes('attributes') || 
       lowerDesc.includes('operations') || 
       lowerDesc.includes('identifiers'))) {
    score += 5;
  }
  if (title.includes('data') && 
      (title.includes('collection') || 
       title.includes('information'))) {
    score += 4;
  }

  // Enhanced scoring for encryption and security
  if ((lowerDesc.includes('encrypted') || lowerDesc.includes('end-to-end')) && 
      (lowerDesc.includes('data') || lowerDesc.includes('message'))) {
    score -= 5;  // Strong reduction for encryption
  }

  // Enhanced scoring for minimal data collection
  if (lowerDesc.includes('optionally') || lowerDesc.includes('optional')) {
    score -= 3;
  }

  // Enhanced scoring for privacy-preserving contact discovery
  if (lowerDesc.includes('cryptographically') || 
      (lowerDesc.includes('protect') && lowerDesc.includes('privacy'))) {
    score -= 4;
  }

  // Adjusted scoring for third-party relationships
  if ((lowerDesc.includes('third party') || lowerDesc.includes('third-party')) && 
      (lowerDesc.includes('bound by') || lowerDesc.includes('privacy policies'))) {
    score -= 3;  // Reduce risk when third parties are bound by privacy policies
  }

  // Account control scoring
  if (lowerDesc.includes('terminate') && !lowerDesc.includes('data')) {
    score -= 3;  // Account termination without data implications is low risk
  }

  // Data storage location scoring
  if (lowerDesc.includes('stored on user devices') || 
      lowerDesc.includes('stored locally')) {
    score -= 4;  // Local storage is safer than server storage
  }


  // Enhanced scoring with context awareness
  for (const word of highRiskKeywords) {
    if (keywordMatch(word, lowerDesc)) {
      score += 5;
      matchedKeywords.push({ word, type: 'high' });
    }
  }

  for (const word of mediumRiskKeywords) {
    if (keywordMatch(word, lowerDesc)) {
      score += 2;
      matchedKeywords.push({ word, type: 'medium' });
    }
  }

  for (const word of lowRiskKeywords) {
    if (keywordMatch(word, lowerDesc)) {
      score -= 3;
      matchedKeywords.push({ word, type: 'low' });
    }
  }

  // Context-aware sentiment influence
  const sentiment = highlight?.sentiment?.toLowerCase();
  if (sentiment) {
    if (sentiment === 'positive' && !title.includes('third part')) {
      score -= 3;
    }
    if (sentiment === 'negative') {
      score += 2;
    }
  }

  // Special case adjustments
  if (lowerDesc.includes('minimal') || lowerDesc.includes('limited')) {
    score -= 2;
  }
  if (title.includes('user control') && sentiment === 'positive') {
    return 'low';
  }

  // Debug logging
  console.log({
    title,
    description: description.substring(0, 50) + '...',
    sentiment,
    score,
    matchedKeywords
  });

  // Adjusted thresholds for more accurate risk categorization
  if (score >= 4) return 'high';     // Increased threshold for high risk
  if (score <= -1) return 'low';     // Made it easier to qualify as low risk
  return 'medium';
};
  
  const renderSection = (title, content) => {
    if (!content) return null;
  
    if (title === 'Privacy Risk') {
      const riskLevel = getRiskLevel(content, highlight);
      const tooltipText = `This is considered ${riskLevel.toUpperCase()} risk based on the content and sentiment analysis.`;
      
      return (
        <div className="highlight-section privacy-risk-section">
          <h4>
            Privacy Risk: 
            <span 
              className={`risk-badge ${riskLevel}`} 
              title={tooltipText}
            >
              {riskLevel.toUpperCase()}
            </span>
          </h4>
          <p className="risk-description">{content}</p>
        </div>
      );
    }
  
    return (
      <div className="highlight-section">
        <h4>{title}</h4>
        {title === 'Original Text' ? (
          <blockquote>{content}</blockquote>
        ) : (
          <p>{content}</p>
        )}
      </div>
    );
  };

  return (
    <div className={`key-highlight ${isOpen ? 'open' : ''}`}>
      <button 
        className="highlight-header" 
        onClick={() => setIsOpen(!isOpen)} 
        aria-expanded={isOpen}  
        aria-controls={`highlight-content-${highlight?.id || highlight?.title?.replace(/\s+/g, '-')}`}
      >
        <div className={`highlight-badge ${highlight?.sentiment?.toLowerCase() || 'neutral'}`}>
          {getSentimentIcon(highlight?.sentiment)} {highlight?.title}
        </div>
        <svg
          className={`chevron ${isOpen ? 'open' : ''}`}
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          viewBox="0 0 16 16"
        >
          <path
            fillRule="evenodd"
            d="M1.646 5.646a.5.5 0 0 1 .708 0L8 11.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"
          />
        </svg>
      </button>

      <div className={`highlight-content ${isOpen ? 'open' : ''}`}>
        {renderSection('Original Text', highlight?.text)}
        {renderSection('User Impact', highlight?.impact)}
        {renderSection('Privacy Risk', highlight?.description)}
      </div>
    </div>
  );
};

export default KeyHighlight;