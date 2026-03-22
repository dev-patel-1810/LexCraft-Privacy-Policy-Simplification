import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Iridescence from '../LandingBack/Iridescence';
import './Landing.css'; // Reusing Landing.css styles

function Category() {
  const { categoryId } = useParams();
  const location = useLocation();
  const { category } = location.state || {};
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { t, i18n } = useTranslation();
  
  const [appAnalyses, setAppAnalyses] = useState({});
  const [analyzingApps, setAnalyzingApps] = useState({});
  const [dotCount, setDotCount] = useState(0);
  const navigate = useNavigate();

  // Animation for the dots in "Analyzing..."
  useEffect(() => {
    let interval;
    if (Object.keys(analyzingApps).length > 0) {
      interval = setInterval(() => {
        setDotCount((prevCount) => (prevCount + 1) % 4);
      }, 500);
    }
    return () => clearInterval(interval);
  }, [analyzingApps]);

  // Sample apps for each category - updated with new categories and apps
  const categoryApps = {
    'social-media': [
      { name: 'Instagram', policyUrl: 'https://help.instagram.com/519522125107875' },
      { name: 'Facebook', policyUrl: 'https://www.facebook.com/policy.php' },
      { name: 'Twitter', policyUrl: 'https://twitter.com/en/privacy' },
      { name: 'LinkedIn', policyUrl: 'https://www.linkedin.com/legal/privacy-policy' },
      { name: 'TikTok', policyUrl: 'https://www.tiktok.com/legal/privacy-policy' }
    ],
    'games': [
      { name: 'Fortnite', policyUrl: 'https://www.epicgames.com/site/en-US/privacypolicy' },
      { name: 'Minecraft', policyUrl: 'https://www.minecraft.net/en-us/privacy-policy' },
      { name: 'Roblox', policyUrl: 'https://www.roblox.com/info/privacy' },
      { name: 'Call of Duty', policyUrl: 'https://www.activision.com/legal/privacy-policy' },
      { name: 'PUBG', policyUrl: 'https://pubg.com/privacy-policy/' }
    ],
    'fitness': [
      { name: 'Fitbit', policyUrl: 'https://www.fitbit.com/global/us/legal/privacy-policy' },
      { name: 'MyFitnessPal', policyUrl: 'https://www.myfitnesspal.com/privacy-policy' },
      { name: 'Strava', policyUrl: 'https://www.strava.com/legal/privacy' },
      { name: 'Nike Run Club', policyUrl: 'https://www.nike.com/help/a/nike-privacy-policy' },
      { name: 'Calm', policyUrl: 'https://www.calm.com/privacy' }
    ],
    'finance': [
      { name: 'PayPal', policyUrl: 'https://www.paypal.com/us/webapps/mpp/ua/privacy-full' },
      { name: 'Venmo', policyUrl: 'https://venmo.com/legal/us-privacy-policy/' },
      { name: 'Robinhood', policyUrl: 'https://robinhood.com/us/en/about/legal/privacy/' },
      { name: 'Coinbase', policyUrl: 'https://www.coinbase.com/legal/privacy' },
      { name: 'Cash App', policyUrl: 'https://cash.app/legal/us/en-us/privacy' }
    ],
    'shopping': [
      { name: 'Amazon', policyUrl: 'https://www.amazon.com/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ' },
      { name: 'eBay', policyUrl: 'https://www.ebay.com/help/policies/member-behaviour-policies/user-privacy-notice-privacy-policy?id=4260' },
      { name: 'Etsy', policyUrl: 'https://www.etsy.com/legal/privacy/' },
      { name: 'Walmart', policyUrl: 'https://corporate.walmart.com/privacy-security/walmart-privacy-policy' },
      { name: 'Target', policyUrl: 'https://www.target.com/c/target-privacy-policy/-/N-4sr7p' }
    ],
    'education': [
      { name: 'Coursera', policyUrl: 'https://www.coursera.org/about/privacy' },
      { name: 'Khan Academy', policyUrl: 'https://www.khanacademy.org/about/privacy-policy' },
      { name: 'Duolingo', policyUrl: 'https://www.duolingo.com/privacy' },
      { name: 'Udemy', policyUrl: 'https://www.udemy.com/terms/privacy/' },
      { name: 'edX', policyUrl: 'https://www.edx.org/edx-privacy-policy' }
    ],
    'productivity': [
      { name: 'Microsoft 365', policyUrl: 'https://privacy.microsoft.com/en-us/privacystatement' },
      { name: 'Google Workspace', policyUrl: 'https://policies.google.com/privacy' },
      { name: 'Notion', policyUrl: 'https://www.notion.so/Privacy-Policy-3468d120cf614d4c9014c09f6adc9091' },
      { name: 'Evernote', policyUrl: 'https://evernote.com/privacy/policy' },
      { name: 'Trello', policyUrl: 'https://www.atlassian.com/legal/privacy-policy' }
    ],
    'entertainment': [
      { name: 'Netflix', policyUrl: 'https://help.netflix.com/legal/privacy' },
      { name: 'Spotify', policyUrl: 'https://www.spotify.com/us/legal/privacy-policy/' },
      { name: 'Amazon Prime', policyUrl: 'https://www.amazon.com/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ' },
      { name: 'Disney+', policyUrl: 'https://www.disneyplus.com/legal/privacy-policy' },
      { name: 'YouTube', policyUrl: 'https://policies.google.com/privacy' }
    ],
    'utility': [
      { name: 'Microsoft Office', policyUrl: 'https://privacy.microsoft.com/en-us/privacystatement' },
      { name: 'Google Docs', policyUrl: 'https://policies.google.com/privacy' },
      { name: 'WPS Office', policyUrl: 'https://www.wps.com/privacy-policy' },
      { name: 'Adobe Acrobat', policyUrl: 'https://www.adobe.com/privacy/policy.html' },
      { name: 'Dropbox', policyUrl: 'https://www.dropbox.com/privacy' }
    ],
    'food-and-drink': [
      { name: 'Zomato', policyUrl: 'https://www.zomato.com/privacy' },
      { name: 'Swiggy', policyUrl: 'https://www.swiggy.com/privacy-policy' },
      { name: 'Uber Eats', policyUrl: 'https://www.uber.com/legal/en/document/?name=privacy-notice' },
      { name: 'DoorDash', policyUrl: 'https://help.doordash.com/consumers/s/privacy-policy-us' },
      { name: 'Grubhub', policyUrl: 'https://www.grubhub.com/legal/privacy-policy' }
    ]
  };

  // Get apps for the current category
  const currentCategoryApps = categoryApps[categoryId] || [];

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
    } else {
      // Set this app as analyzing
      setAnalyzingApps(prev => ({
        ...prev,
        [app.name]: true
      }));
      
      // Start analyzing directly with the policy URL
      analyzePolicy(app);
    }
  };

  const analyzePolicy = async (app) => {
    try {
      // Make the API call directly with the app's policy URL
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: app.name,
          policyText: app.policyUrl,
          language: i18n.language // Use the current language
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.message || t('landing.analyzeError'));
      }

      const data = await response.json();

      // Navigate to analysis page with the result
      navigate('/analysis', { 
        state: { 
          analysis: {
            ...data,
            appName: app.name
          }
        }
      });
    } catch (error) {
      console.error(t('landing.analyzeError'), error);
      setError(error.message || t('landing.analyzeErrorRetry'));
    } finally {
      // Remove this app from analyzing state
      setAnalyzingApps(prev => {
        const newState = {...prev};
        delete newState[app.name];
        return newState;
      });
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
      
      <h1 className="category-title">{category || categoryId.replace(/-/g, ' ')}</h1>
      
      <div className="app-policies-grid">
        {currentCategoryApps.map((app) => (
          <div key={app.name} className="policy-card">
            <div className="policy-header">
              <h3>{app.name}</h3>
              <div 
                className="risk-badge"
                style={{ 
                  backgroundColor: !appAnalyses[app.name] ? '#6b7280' :
                                appAnalyses[app.name]?.recommendation?.overall_risk_level === 'high' ? '#ef4444' : 
                                appAnalyses[app.name]?.recommendation?.overall_risk_level === 'medium' ? '#f59e0b' : '#22c55e' 
                }}
              >
                {!appAnalyses[app.name] ? 'Analyze' : 
                 `${appAnalyses[app.name]?.recommendation?.overall_risk_level?.charAt(0).toUpperCase() + 
                   appAnalyses[app.name]?.recommendation?.overall_risk_level?.slice(1)} Risk`}
              </div>
            </div>
            <p className="risk-description">
              {!appAnalyses[app.name] ? `Analyze ${app.name}'s privacy policy` : 
                `${app.name} is a ${appAnalyses[app.name]?.recommendation?.overall_risk_level || 'unknown'} risk app`
              }
            </p>
            <button 
              className="view-policy-btn"
              onClick={() => handleViewAnalysis(app)}
              disabled={analyzingApps[app.name]}
            >
              {analyzingApps[app.name] ? 
                <span className="analyzing-text">{t('landing.analyzing')}{'.'.repeat(dotCount)}</span> : 
                (!appAnalyses[app.name] ? 'Analyze Now' : 'View Analysis')}
            </button>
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

export default Category;