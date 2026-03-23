import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utilities/axiosConfig';

const SessionCheck = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      try {
        await api.get('/api/auth/me');
      } catch (error) {
        // If session is invalid, redirect to login
        if (error.response?.status === 401 || 
            error.response?.status === 400 || 
            error.message === 'Network Error') {
          localStorage.clear();
          sessionStorage.clear();
          navigate('/login');
        }
      }
    };

    checkSession();
    
    // Check session every 5 minutes
    const interval = setInterval(checkSession, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [navigate]);

  return children;
};

export default SessionCheck;