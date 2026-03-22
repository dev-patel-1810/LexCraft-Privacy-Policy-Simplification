import React from 'react';
import './Recommendations.css';

const Recommendations = ({ recommendations }) => {
  if (!recommendations || !recommendations.action_items || recommendations.action_items.length === 0) {
    return (
      <section className="recommendations">
        <h2>Recommendations</h2>
        <p>No recommendations available</p>
      </section>
    );
  }

  return (
    <section className="recommendations">
      <h2>Recommendations</h2>
      <div className="checklist">
        {recommendations.action_items.map((item, index) => (
          <div key={index} className="checklist-item">
            <input type="checkbox" id={`action-${index}`} />
            <label htmlFor={`action-${index}`}>
              <div className="action-content">
                <div className="action-text">
                  {typeof item === 'string' ? item : item.action || 'No action specified'}
                </div>
                {typeof item === 'object' && item.priority && (
                  <div className="action-priority">{item.priority}</div>
                )}
                {typeof item === 'object' && item.alternative && (
                  <div className="alternative">
                    ↪️ Alternative: {item.alternative}
                  </div>
                )}
              </div>
            </label>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Recommendations;