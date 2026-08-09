import { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [hasProfile, setHasProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkProfile = async (role) => {
    try {
      if (role === 'student') {
        const profile = await profileService.getStudent();
        setHasProfile(Boolean(profile));
        return Boolean(profile);
      }
      if (role === 'business') {
        const profile = await profileService.getBusiness();
        setHasProfile(Boolean(profile));
        return Boolean(profile);
      }
      setHasProfile(false);
      return false;
    } catch {
      setHasProfile(false);
      return false;
    }
  };

  useEffect(() => {
    const boot = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const me = await authService.me();
        setUser(me);
        await checkProfile(me.role);
      } catch {
        localStorage.removeItem('token');
        setUser(null);
        setHasProfile(null);
      } finally {
        setLoading(false);
      }
    };

    boot();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('token', data.token);
    const { token, ...userData } = data;
    setUser(userData);
    const profileReady = await checkProfile(userData.role);
    return { user: userData, hasProfile: profileReady };
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    localStorage.setItem('token', data.token);
    const { token, ...userData } = data;
    setUser(userData);
    setHasProfile(false);
    return { user: userData, hasProfile: false };
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setHasProfile(null);
  };

  const markProfileComplete = () => setHasProfile(true);

  return (
    <AuthContext.Provider
      value={{
        user,
        hasProfile,
        loading,
        login,
        register,
        logout,
        markProfileComplete,
        refreshProfile: () => (user ? checkProfile(user.role) : Promise.resolve(false)),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
