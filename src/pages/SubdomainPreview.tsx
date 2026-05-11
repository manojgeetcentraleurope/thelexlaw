import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import LawyerSubdomainPage from './LawyerSubdomainPage';
import SubdomainNotFound from './SubdomainNotFound';

const SubdomainPreview = () => {
  const { slug } = useParams<{ slug: string }>();
  useEffect(() => { document.title = `${slug} | TheLexLaw`; }, [slug]);
  if (!slug || !/^[a-z0-9-]{3,40}$/.test(slug)) return <SubdomainNotFound slug={slug} />;
  return <LawyerSubdomainPage slug={slug} />;
};

export default SubdomainPreview;
