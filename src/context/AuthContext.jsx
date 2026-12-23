
import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await authService.getCurrentUser(token);
        setUser(currentUser);
      } catch (error) {
        console.error('Session expired or invalid:', error);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [token]);

  async function login(credentials) {
    const data = await authService.login(credentials);

    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.user);
  }

  async function register(userData) {
    await authService.register(userData);

    // Registration returns a user, not a JWT.
    // Log in immediately after successful registration.
    await login({
      email: userData.email,
      password: userData.password,
    });
  }


  async function updateProfile(profileData) {
    const updatedUser = await authService.updateProfile(profileData, token);
    setUser(updatedUser);
    return updatedUser;
  }
  
  async function changePassword(passwordData) {
    await authService.changePassword(passwordData, token);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
    value={{
      user,
      token,
      loading,
      login,
      register,
      logout,
      updateProfile,
      changePassword,
    }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
