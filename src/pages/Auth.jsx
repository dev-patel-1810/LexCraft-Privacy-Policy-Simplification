import React, { useState } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { Navigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import SignupForm from '../components/auth/SignupForm';
import './Auth.css';

function Auth() {
  const { user } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  if (user) {
    return <Navigate to="/analyze" />;
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        {isLogin ? <LoginForm /> : <SignupForm />}
        <p className="auth-switch">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            className="switch-btn" 
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;