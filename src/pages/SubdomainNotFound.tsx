import { Button } from '@/components/ui/button';
import { Scale } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SubdomainNotFound = ({ slug }: { slug?: string }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#fafaf8] flex flex-col items-center justify-center px-4 text-center">
      <Scale className="w-12 h-12 text-[#1a365d] mb-4" />
      <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#1a365d] mb-3">TheLexLaw</h1>
      <p className="text-lg text-foreground/80 mb-2">This legal profile is not yet available{slug ? `: ${slug}` : ''}.</p>
      <p className="text-muted-foreground mb-8 max-w-md">Are you a lawyer? Claim this URL for free in under 5 minutes.</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button size="lg" className="bg-[#1a365d] text-white hover:bg-[#1a365d]/90" onClick={() => (window.location.href = 'https://thelexlaw.com/register-lawyer')}>
          Register as a Lawyer
        </Button>
        <Button size="lg" variant="outline" onClick={() => (window.location.href = 'https://thelexlaw.com/lawyers')}>
          Browse Lawyer Directory
        </Button>
      </div>
      <a href="https://thelexlaw.com" className="mt-10 text-xs text-muted-foreground underline">Powered by TheLexLaw</a>
    </div>
  );
};

export default SubdomainNotFound;
