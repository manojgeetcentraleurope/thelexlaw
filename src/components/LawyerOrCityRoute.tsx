import { Navigate, useParams } from "react-router-dom";
import LawyerProfile from "@/pages/LawyerProfile";
import CityLanding from "@/pages/CityLanding";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Backward-compat router for /lawyers/:idOrCity
 * - If the param looks like a UUID, redirect to canonical /lawyer/:id
 * - Otherwise render the CityLanding page
 */
const LawyerOrCityRoute = () => {
  const { idOrCity } = useParams<{ idOrCity: string }>();
  if (idOrCity && UUID_RE.test(idOrCity)) {
    return <Navigate to={`/lawyer/${idOrCity}`} replace />;
  }
  return <CityLanding />;
};

export default LawyerOrCityRoute;
