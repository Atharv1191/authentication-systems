import axios from 'axios';
import { createContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export const AppContext = createContext();

export const AppContextProvider = (props) => {
  // Allow cookies if backend uses session cookies
  axios.defaults.withCredentials = true;

  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  // Function to check authentication state
  const getAuthState = async () => {
    try {
      const token = localStorage.getItem('token'); // Check local token
      console.log('Checking auth state from:', `${backendUrl}/api/auth/is-auth`);

      const { data } = await axios.get(`${backendUrl}/api/auth/is-auth`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}, // Attach token if exists
      });

      if (data.success) {
        setIsLoggedIn(true);
        console.log('User is authenticated.');
        await getUserData(token); // Fetch user data upon successful authentication
      } else {
        console.log('User is not authenticated.');
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Error during auth state check:', error);
      setIsLoggedIn(false);
      toast.error(error.response?.data?.message || 'Failed to check authentication state.');
    }
  };

  // Function to fetch user data
  const getUserData = async (token) => {
    try {
      console.log('Fetching user data from:', `${backendUrl}/api/user/data`);
      const { data } = await axios.get(`${backendUrl}/api/user/data`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (data.success) {
        setUserData(data.userData);
      } else {
        toast.error(data.message || 'Failed to fetch user data.');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch user data.');
    }
  };

  // useEffect to check authentication state on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token found. User is not logged in.');
      setIsLoggedIn(false);
      return;
    }
    getAuthState();
  }, []);

  // Context value
  const value = {
    backendUrl,
    isLoggedIn,
    setIsLoggedIn,
    userData,
    setUserData,
    getUserData,
  };

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  );
};
