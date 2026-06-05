import { Navigate, useLocation } from 'react-router-dom';

/**
 * Legacy lawyer auth route — superseded by unified /sign-in,
 * which auto-detects lawyer accounts via lawyer_registrations.
 */
const LawyerAuth = () => {
  const { search } = useLocation();
  return <Navigate to={`/sign-in${search}`} replace />;
};

export default LawyerAuth;
