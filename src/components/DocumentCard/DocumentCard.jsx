import React, { useState } from 'react';
import './DocumentCard.css';

function DocumentCard({ doc, onViewSummary }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this analysis?')) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`http://localhost:5000/api/analyses/${doc._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete analysis');
      }

      // Reload the page to refresh the list
      window.location.reload();
    } catch (error) {
      setError('Failed to delete analysis');
      console.error('Error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="document-card">
      <div className="document-header">
        <h2>{doc.appName}</h2>
        <span className={`risk-badge ${doc.riskLevel.toLowerCase()}`}>
          {doc.riskLevel} Risk
        </span>
      </div>

      {error && <div className="error-message">{error}</div>}
      
      <div className="document-actions">
        <button 
          onClick={() => onViewSummary(doc)} 
          className="view-btn"
        >
          View Summary
        </button>
        <button 
          onClick={handleDelete} 
          className="delete-btn"
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

export default DocumentCard;
