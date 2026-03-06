import { useUser } from '../contexts/UserProvider';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Requirement 1: Authentication enforcement
 * Protects routes from unauthenticated users.
 */
export default function RequireAuth({ children }) {
  const { user } = useUser();
  const location = useLocation();

  // Requirement 53: Reject unauthenticated access
  if (!user.isLoggedIn) {
    // Redirect to login, but save the current location so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}