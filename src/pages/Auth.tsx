import { Navigate, useLocation } from 'react-router-dom';

/**
 * Legacy route — superseded by unified /sign-in.
 * Preserve any ?redirect= query parameter.
 */
const Auth = () => {
  const { search } = useLocation();
  return <Navigate to={`/sign-in${search}`} replace />;
};

export default Auth;
