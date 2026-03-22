import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import DocumentCard from '../components/DocumentCard/DocumentCard';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';
import './Documents.css';

function Documents() {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchDocuments = useCallback(async () => {
    if (!user || !user.token) {
      setIsLoading(false);
      return;
    }
    try {
      const tokenParts = user.token.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      const userId = payload.userId;

      const response = await fetch(`http://localhost:5000/api/analyses?userId=${userId}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error(t('documents.fetch_error'));
      }
      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      setError(t('documents.fetch_error'));
    } finally {
      setIsLoading(false);
    }
  }, [user, t]);

  useEffect(() => {
    if (user && user.token) {
      fetchDocuments();
    } else {
      setIsLoading(false);
    }
  }, [user, fetchDocuments]);

  const deleteAllDocuments = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch('http://localhost:5000/api/analyses', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(t('documents.delete_error'));
      }
      
      setDocuments([]);
    } catch (error) {
      setError(t('documents.delete_error'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleViewSummary = (document) => {
    navigate('/summary', {
      state: { 
        summary: {
          appName: document.appName,
          uploadDate: document.analysisDate,
          summary: document.briefSummary,
          positives: document.positives || [],
          negatives: document.negatives || [],
          key_highlights: document.key_highlights || [],
          recommendation: {
            overall_risk_level: document.riskLevel.toLowerCase(),
            summary: document.briefSummary,
            action_items: document.actionItems || [],
            alternatives: document.alternatives || []
          },
          analysisId: document._id,
          language: localStorage.getItem('i18nextLng')
        }
      }
    });
  };

  if (isLoading) {
    return (
      <div className="documents-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('documents.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="documents-page">
        <div className="error-container">
          <h2>{t('common.error')}</h2>
          <p>{error}</p>
          <button onClick={fetchDocuments} className="retry-btn">
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="documents-page">
      <Iridescence
  color={[0.98, 0.99, 1]} // Almost pure white with the faintest blue tint
  speed={0.15}            // Very slow movement
  amplitude={0.04}        // Barely noticeable ripple
  mouseReact={false}      // Disable extra movement on mouse
  style={{
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    zIndex: -1,
    opacity: 0.35,                      // Extremely soft presence
    backgroundColor: '#0C0C12',         // Rich base
    filter: 'blur(50px) saturate(1)'    // Max softness, neutral tone
  }}
/>
      <div className="documents-header">
        <h1>{t('documents.title')}</h1>
        {documents.length > 0 && (
          <>
            <p className="documents-count">
              {t('documents.count', { count: documents.length })}
            </p>
            <button 
              onClick={deleteAllDocuments} 
              className="delete-all-btn"
              disabled={isDeleting}
            >
              {isDeleting ? t('documents.deleting') : t('documents.delete_all')}
            </button>
          </>
        )}
      </div>
      
      <div className="documents-list">
        {documents.length === 0 ? (
          <div className="no-documents">
            <h2>{t('documents.empty_title')}</h2>
            <p>{t('documents.empty_message')}</p>
          </div>
        ) : (
          documents.map((doc) => (
            <DocumentCard
              key={doc._id}
              doc={doc}
              onViewSummary={handleViewSummary}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default Documents;