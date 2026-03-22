import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();

  const fetchDocuments = useCallback(async () => {
    if (!user || !user.token) {
      setIsLoading(false);
      return;
    }
    try {
      // Extract userId from token
      const tokenParts = user.token.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      const userId = payload.userId;

      const response = await fetch('http://localhost:5000/api/analyses', {
        headers: {
          'Authorization': `Bearer ${user.token}`,
          'Content-Type': 'application/json',
          'userId': userId  // Add userId to headers
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch documents');
      }
      const data = await response.json();
      console.log('Fetched documents:', data);
      setDocuments(data);
    } catch (error) {
      setError('Failed to load documents');
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
}, [user]);

  const handleViewDocument = () => {
    navigate('/summary', {
      state: {
        analysis: {
          appName: 'Instagram Privacy Policy',
          uploadDate: new Date().toISOString(),
          clauses: [
            {
              title: "Data Collection",
              riskLevel: "High",
              originalText: "Instagram collects information about how you use our services, including the types of content you view or engage with, the features you use, the actions you take, the people or accounts you interact with, and the time, frequency, and duration of your activities.",
              simplifiedText: "Instagram tracks everything you do on their platform - what you look at, what features you use, who you interact with, and how long you spend on the app."
            },
            {
              title: "Data Sharing",
              riskLevel: "Medium",
              originalText: "We share information with third parties who help us operate, provide, improve, integrate, customize, support, and market our services.",
              simplifiedText: "Instagram shares your information with various third-party companies that help them run and improve their services."
            }
          ],
          questions: [
            {
              question: "Will my data be shared with third parties?",
              answer: "Yes, Instagram shares user data with third-party service providers to help operate and improve their services."
            }
          ]
        }
      }
    });
  };

  return (
    <div className="dashboard-page">
      <h1>Your Documents</h1>
      
      <div className="documents-grid">
        <div className="document-card">
          <h3>Instagram Privacy Policy</h3>
          <p className="upload-date">Uploaded on {new Date().toLocaleDateString()}</p>
          <div className="card-actions">
            <button className="view-btn" onClick={handleViewDocument}>View Document</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;