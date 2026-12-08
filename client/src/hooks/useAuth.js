import { useSelector } from 'react-redux';

export const useAuth = () => {
  const { user, token, initialized } = useSelector((state) => state.auth);
  return {
    user,
    token,
    initialized,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
  };
};
