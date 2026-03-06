import { useUser } from '../contexts/UserProvider';
import { Navigate } from 'react-router-dom';

/**
 * Requirement 2 & 7: Role-based authorization
 * Ensures only users with the 'ADMIN' role can access the wrapped routes.
 */
export default function AdminRoute({ children }) {
  const { user } = useUser();

  // Requirement 157: Only show available services to appropriate users
  if (user.role !== "ADMIN") {
    // Redirect unauthorized users to a forbidden page or back to home
    return <Navigate to="/" replace />;
  }

  return children;
}