import i18n from '../i18n';

export const formatAPIRequest = (data) => {
  // Implement your formatting logic here
  return formattedData;
};

export const initializeLanguage = () => {
  const savedLanguage = localStorage.getItem('i18nextLng');
  if (savedLanguage) {
    i18n.changeLanguage(savedLanguage);
  }
};

export const getCurrentLanguage = () => {
  return localStorage.getItem('i18nextLng') || 'en';
};

// Add other utility functions as needed