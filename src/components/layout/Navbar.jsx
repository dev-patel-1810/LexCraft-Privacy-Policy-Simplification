import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTranslation } from 'react-i18next';
import logo from '../../assets/LX .png';  // Add this import
import NavText from '../../NavbarText/NavbarText'; 
import './Navbar.css';

function Navbar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'te', name: 'తెలుగు' }
  ];

  const handleLanguageChange = (newLanguage) => {
    localStorage.setItem('i18nextLng', newLanguage);
    i18n.changeLanguage(newLanguage).then(() => {
      // Reload the page after language change
      window.location.reload();
    });
  };
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
        <img src={logo} alt="LexCraft Logo" className="navbar-logo" />
        {t('navbar.brand')} 
        </Link>
        <div className="navbar-links">
          <div className="main-nav-links">
            <Link to="/" className={currentPath === '/' ? 'active' : ''}>
              <NavText text={t('navbar.home')} disabled={false} speed={3} className='custom-class' />
            </Link>
            {user ? (
              <>
                <Link 
                  to="/analyze" 
                  className={currentPath === '/analyze' ? 'active' : ''}
                >
                  <NavText text={t('navbar.analyze')} disabled={false} speed={3} className='custom-class' />
                </Link>
                <Link 
                  to="/documents" 
                  className={currentPath === '/documents' ? 'active' : ''}
                >
                  <NavText text={t('navbar.documents')} disabled={false} speed={3} className='custom-class' />
                </Link>
              </>
            ) : null}
            <Link 
              to="/about" 
              className={currentPath === '/about' ? 'active' : ''}
            >
              <NavText text={t('navbar.about')} disabled={false} speed={3} className='custom-class' />
            </Link>
          </div>
          <div className="right-nav-items">
            <div className="language-selector">
              <select
                value={i18n.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="language-dropdown"
                id="language-selector"
                name="language"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
            {user ? (
              <div className="profile-container">
                <div className="profile-icon">
                  {user.username[0].toUpperCase()}
                  <div className="profile-dropdown">
                    <span className="profile-username">{user.username}</span>
                    <button onClick={logout} className="nav-button">
                      {t('navbar.logout')}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link to="/auth" className="nav-button">
                {t('navbar.login')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
export default Navbar;