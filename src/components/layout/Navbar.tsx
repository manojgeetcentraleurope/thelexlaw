import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Scale, Menu, X, Zap, Users, Wrench, BookOpen, ChevronDown, LogOut, User, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCurrentLawyer } from '@/hooks/useCurrentLawyer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const toolsDropdown = [
  { path: '/tools/cheque-bounce-notice', label: 'Cheque Bounce Notice' },
  { path: '/tools/bail-checker', label: 'Bail Checker' },
  { path: '/tools/fir-explainer', label: 'FIR Explainer' },
  { path: '/tools/rti-generator', label: 'RTI Generator' },
  { path: '/tools', label: 'View All Tools' },
];

const resourcesDropdown = [
  { path: '/bare-acts', label: 'Bare Acts' },
  { path: '/ipc', label: 'IPC Explorer' },
  { path: '/case-library', label: 'Case Library' },
  { path: '/templates', label: 'Templates' },
  { path: '/blog', label: 'Blog' },
];

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { lawyer } = useCurrentLawyer();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b bg-card/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3" aria-label="Home">
            <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-gold">
              <Scale className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-sm font-medium sm:hidden">Home</span>
            <div className="hidden sm:block">
              <h1 className="font-serif text-lg font-bold text-foreground leading-tight">
                TheLexLaw <span className="text-secondary">India</span>
              </h1>
              <p className="text-xs text-muted-foreground">AI Legal Assistant</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <Link to="/chat">
              <Button variant={isActive('/chat') ? 'secondary' : 'ghost'} size="sm" className={isActive('/chat') ? 'bg-secondary/20 text-secondary' : ''}>
                <Zap className="w-4 h-4 mr-1.5" /> AI Chat
              </Button>
            </Link>

            <Link to="/lawyers">
              <Button variant={isActive('/lawyers') ? 'secondary' : 'ghost'} size="sm" className={isActive('/lawyers') ? 'bg-secondary/20 text-secondary' : ''}>
                <Users className="w-4 h-4 mr-1.5" /> Find Lawyers
              </Button>
            </Link>

            {/* Legal Tools Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenDropdown('tools')} onMouseLeave={() => setOpenDropdown(null)}>
              <Button variant="ghost" size="sm">
                <Wrench className="w-4 h-4 mr-1.5" /> Legal Tools <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
              {openDropdown === 'tools' && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-card border rounded-lg shadow-elevated py-2 z-50">
                  {toolsDropdown.map((item) => (
                    <Link key={item.path} to={item.path} className="block px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Resources Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenDropdown('resources')} onMouseLeave={() => setOpenDropdown(null)}>
              <Button variant="ghost" size="sm">
                <BookOpen className="w-4 h-4 mr-1.5" /> Resources <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
              {openDropdown === 'resources' && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-card border rounded-lg shadow-elevated py-2 z-50">
                  {resourcesDropdown.map((item) => (
                    <Link key={item.path} to={item.path} className="block px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors">
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/pricing">
              <Button variant={isActive('/pricing') ? 'secondary' : 'ghost'} size="sm">
                Pricing
              </Button>
            </Link>
          </div>

          {/* Right Side */}
          <div className="hidden lg:flex items-center gap-2">
            <Link to="/for-lawyers">
              <Button variant="outline" size="sm" className="border-secondary text-secondary hover:bg-secondary/10">
                For Lawyers
              </Button>
            </Link>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="ghost">
                    <User className="w-4 h-4 mr-1.5" /> Account <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card z-50">
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-xs text-muted-foreground">Signed in as</div>
                    <div className="text-sm truncate">{user.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {lawyer && (
                    <DropdownMenuItem onClick={() => navigate('/lawyer-dashboard')}>
                      <LayoutDashboard className="w-4 h-4 mr-2" /> My Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/sign-in">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <User className="w-4 h-4 mr-1.5" /> Login
                </Button>
              </Link>
            )}
            <Link to="/chat">
              <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile: always-visible auth control + hamburger */}
          <div className="flex lg:hidden items-center gap-1">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="ghost" className="px-2">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold uppercase">
                      {(user.email ?? '?').charAt(0)}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-card z-50">
                  <DropdownMenuLabel className="font-normal">
                    <div className="text-xs text-muted-foreground">Signed in as</div>
                    <div className="text-sm truncate">{user.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {lawyer && (
                    <DropdownMenuItem onClick={() => navigate('/lawyer-dashboard')}>
                      <LayoutDashboard className="w-4 h-4 mr-2" /> My Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/sign-in">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <User className="w-4 h-4 mr-1" /> Login
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu">
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t animate-fade-in">
            <div className="flex flex-col gap-1">
              <Link to="/chat" onClick={() => setMobileMenuOpen(false)}>
                <Button variant={isActive('/chat') ? 'secondary' : 'ghost'} className="w-full justify-start">
                  <Zap className="w-4 h-4 mr-2" /> AI Chat
                </Button>
              </Link>
              <Link to="/lawyers" onClick={() => setMobileMenuOpen(false)}>
                <Button variant={isActive('/lawyers') ? 'secondary' : 'ghost'} className="w-full justify-start">
                  <Users className="w-4 h-4 mr-2" /> Find Lawyers
                </Button>
              </Link>

              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-3 pb-1">Legal Tools</p>
              {toolsDropdown.map((item) => (
                <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start text-sm">{item.label}</Button>
                </Link>
              ))}

              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-4 pt-3 pb-1">Resources</p>
              {resourcesDropdown.map((item) => (
                <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start text-sm">{item.label}</Button>
                </Link>
              ))}

              <div className="border-t mt-3 pt-3 flex flex-col gap-2">
                <Link to="/for-lawyers" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full border-secondary text-secondary">For Lawyers</Button>
                </Link>
                {user ? (
                  <>
                    <div className="px-4 py-2 text-xs text-muted-foreground border rounded-md">
                      Signed in as <span className="text-foreground font-medium">{user.email}</span>
                    </div>
                    {lawyer && (
                      <Link to="/lawyer-dashboard" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start">
                          <LayoutDashboard className="w-4 h-4 mr-2" /> My Dashboard
                        </Button>
                      </Link>
                    )}
                    <Button variant="outline" className="w-full" onClick={() => { handleSignOut(); setMobileMenuOpen(false); }}>
                      <LogOut className="w-4 h-4 mr-2" /> Logout
                    </Button>
                  </>
                ) : (
                  <Link to="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-primary text-primary-foreground">
                      <User className="w-4 h-4 mr-2" /> Login
                    </Button>
                  </Link>
                )}
                <Link to="/chat" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-secondary text-secondary-foreground">Get Started</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
