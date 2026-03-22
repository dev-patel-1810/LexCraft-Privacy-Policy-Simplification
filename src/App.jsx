import React from 'react';
import { AuthProvider, useAuth } from './components/auth/AuthContext';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Landing from './pages/Landing';
import Summary from './pages/Summary';
import Analysis from './pages/Analysis';
import Category from './pages/Category';
import CustomApp from './pages/CustomApp'; // Import the new CustomApp component
import Navbar from './components/layout/Navbar';
import Documents from './pages/Documents';
import About from './pages/About';
import './App.css';
import { useTranslation } from 'react-i18next';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" />;
  return children;
};

function App() {
  const { t } = useTranslation();
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/analyze" element={
            <ProtectedRoute>
              <Landing />
            </ProtectedRoute>
          } />
          <Route path="/analysis" element={
            <ProtectedRoute>
              <Analysis />
            </ProtectedRoute>
          } />
          <Route path="/summary" element={
            <ProtectedRoute>
              <Summary />
            </ProtectedRoute>
          } />
          <Route path="/documents" element={
            <ProtectedRoute>
              <Documents />
            </ProtectedRoute>
          } />
          <Route path="/category/:categoryId" element={
            <ProtectedRoute>
              <Category />
            </ProtectedRoute>
          } />
          {/* Add the new CustomApp route */}
          <Route path="/custom-app" element={
            <ProtectedRoute>
              <CustomApp />
            </ProtectedRoute>
          } />
          <Route path="/about" element={<About />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;