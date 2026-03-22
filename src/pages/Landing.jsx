import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';
import './Landing.css';

function Landing() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { t, i18n } = useTranslation();
  
  const [appAnalyses, setAppAnalyses] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const maxRetries = 3;
  const retryDelay = 2000; // 2 seconds
  
  const navigate = useNavigate();

  // Updated categories with new ones
  const categories = [
    { name: 'Social Media', icon: '📱' },
    { name: 'Games', icon: '🎮' },
    { name: 'Fitness', icon: '💪' },
    { name: 'Finance', icon: '💰' },
    { name: 'Shopping', icon: '🛒' },
    { name: 'Education', icon: '📚' },
    { name: 'Productivity', icon: '✅' },
    { name: 'Entertainment', icon: '🎬' },
    { name: 'Utility', icon: '🔧' },
    { name: 'Food and Drink', icon: '🍔' }
  ];

  // Add the handleCategoryClick function
  const handleCategoryClick = (category) => {
    navigate(`/category/${category.name.toLowerCase().replace(/ /g, '-')}`, {
      state: { category: category.name }
    });
  };

  const analyzePolicy = async (app, retryCount = 0) => {
    try {
      console.log(`Analyzing ${app.name} in ${i18n.language}, attempt ${retryCount + 1}`);
      
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: app.name,
          policyText: app.policyUrl,
          language: i18n.language
        })
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      console.log(`Successfully analyzed ${app.name}`);
      return data;
    } catch (error) {
      console.error(`Error analyzing ${app.name}:`, error);
      
      if (retryCount < maxRetries) {
        console.log(`Retrying ${app.name} analysis in ${retryDelay}ms...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        return analyzePolicy(app, retryCount + 1);
      }
      
      return null;
    }
  };

  // Update analyzeAllPolicies to use categories instead of appPolicies
  const analyzeAllPolicies = async () => {
    setIsAnalyzing(true);
    const results = {};

    // This function is not needed for categories, but keeping it for compatibility
    setIsAnalyzing(false);
    return results;
  };

  useEffect(() => {
    // No need to load analyses for categories
  }, [i18n.language]);

  const handleViewAnalysis = (app) => {
    const analysis = appAnalyses[app.name];
    if (analysis) {
      navigate('/analysis', { 
        state: { 
          analysis: {
            ...analysis,
            appName: app.name
          }
        }
      });
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [id]: value
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (!formData.appName.trim() || !formData.policyText.trim()) {
        throw new Error(t('landing.fillFields'));
      }

      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          language: i18n.language
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || t('landing.analyzeError'));
      }

      const data = await response.json();

      navigate('/analysis', { 
        state: { 
          analysis: {
            ...data,
            appName: formData.appName
          }
        }
      });
    } catch (error) {
      console.error(t('landing.analyzeError'), error);
      setError(error.message || t('landing.analyzeErrorRetry'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="landing-page">
      <Iridescence
        color={[0.89, 0.93, 0.98]}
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
          opacity: 0.15,
          backgroundColor: '#e8eef1',
          filter: 'blur(60px) saturate(1)'
        }}
      />
      
      {/* Updated category grid with 2 columns */}
      <div className="categories-grid">
        {categories.map((category) => (
          <div key={category.name} className="category-card" onClick={() => handleCategoryClick(category)}>
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
          </div>
        ))}
      </div>

      {/* Add the hyperlink at the bottom of the page */}
      <div className="custom-app-link">
        <Link to="/custom-app">Can't find your app? Click Here</Link>
      </div>
    </div>
  );
}

export default Landing;