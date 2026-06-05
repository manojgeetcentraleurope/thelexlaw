import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AdProvider } from "@/contexts/AdContext";
import Index from "./pages/Index";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";
import IPCExplorer from "./pages/IPCExplorer";
import { IPCSectionDetail, CrPCSectionDetail } from "./pages/SectionDetail";
import BareActsLibrary from "./pages/BareActsLibrary";
import BareActDetail from "./pages/BareActDetail";
import LegalTemplates from "./pages/LegalTemplates";
import Judgments from "./pages/Judgments";
import CaseLibrary from "./pages/CaseLibrary";
import CityLanding from "./pages/CityLanding";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import AdminAuth from "./pages/admin/AdminAuth";
import AdminSetup from "./pages/admin/AdminSetup";
import AdminDashboard from "./pages/admin/AdminDashboard";
import BlogEditor from "./pages/admin/BlogEditor";
import BlogList from "./pages/admin/BlogList";
import LawyersList from "./pages/admin/LawyersList";
import LawyerEditor from "./pages/admin/LawyerEditor";
import ContactsList from "./pages/admin/ContactsList";
import RegistrationsQueue from "./pages/admin/RegistrationsQueue";
import KpiDashboard from "./pages/admin/KpiDashboard";
import PaymentsAdmin from "./pages/admin/PaymentsAdmin";
import LawyersDirectory from "./pages/LawyersDirectory";
import LawyersDirectoryPage from "./pages/LawyersDirectoryPage";
import LawyerProfile from "./pages/LawyerProfile";
import ToolsLanding from "./pages/tools/ToolsLanding";
import ChequeBounceNotice from "./pages/tools/ChequeBounceNotice";
import BailChecker from "./pages/tools/BailChecker";
import FIRExplainer from "./pages/tools/FIRExplainer";
import RTIGenerator from "./pages/tools/RTIGenerator";
import ForLawyers from "./pages/ForLawyers";
import LawyerDashboard from "./pages/LawyerDashboard";
import StudentHub from "./pages/StudentHub";
import EnterprisePage from "./pages/EnterprisePage";
import RegisterLawyer from "./pages/RegisterLawyer";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Pricing from "./pages/Pricing";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Disclaimer from "./pages/Disclaimer";
import LawyerSubdomainPage from "./pages/LawyerSubdomainPage";
import SubdomainPreview from "./pages/SubdomainPreview";
import MyWebPresence from "./pages/MyWebPresence";
import SubdomainsAdmin from "./pages/admin/SubdomainsAdmin";
import PracticeAreaLanding from "./pages/PracticeAreaLanding";
import LawyerOrCityRoute from "./components/LawyerOrCityRoute";
import Auth from "./pages/Auth";
import LawyerAuth from "./pages/LawyerAuth";
import SignIn from "./pages/SignIn";
import { Navigate } from "react-router-dom";
import { getSubdomainSlug } from "./lib/slug";

const queryClient = new QueryClient();

const subdomainSlug = getSubdomainSlug();

const App = () => {
  // White-label subdomain mode: render isolated profile page
  if (subdomainSlug && !window.location.pathname.startsWith('/p/')) {
    return (
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <LawyerSubdomainPage slug={subdomainSlug} />
          </TooltipProvider>
        </QueryClientProvider>
      </HelmetProvider>
    );
  }

  return (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AdProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/ipc" element={<IPCExplorer />} />
              <Route path="/ipc/:section" element={<IPCSectionDetail />} />
              <Route path="/crpc/:section" element={<CrPCSectionDetail />} />
              <Route path="/bare-acts" element={<BareActsLibrary />} />
              <Route path="/bare-acts/:actId" element={<BareActDetail />} />
              <Route path="/templates" element={<LegalTemplates />} />
              <Route path="/judgments" element={<Judgments />} />
              <Route path="/case-library" element={<CaseLibrary />} />
              
              {/* Blog Routes */}
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              
              {/* Lawyer Directory Routes */}
              <Route path="/lawyers" element={<LawyersDirectoryPage />} />
              <Route path="/lawyers/city/:city" element={<CityLanding />} />
              <Route path="/lawyer/:id" element={<LawyerProfile />} />
              {/* Backward-compat: /lawyers/:idOrCity — UUID → profile, else city landing */}
              <Route path="/lawyers/:idOrCity" element={<LawyerOrCityRoute />} />
              
              {/* Legal Tools */}
              <Route path="/tools" element={<ToolsLanding />} />
              <Route path="/tools/cheque-bounce-notice" element={<ChequeBounceNotice />} />
              <Route path="/tools/bail-checker" element={<BailChecker />} />
              <Route path="/tools/fir-explainer" element={<FIRExplainer />} />
              <Route path="/tools/rti-generator" element={<RTIGenerator />} />
              
              {/* Info Pages */}
              <Route path="/for-lawyers" element={<ForLawyers />} />
              <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />
              <Route path="/student-hub" element={<StudentHub />} />
              <Route path="/enterprise" element={<EnterprisePage />} />
              <Route path="/register-lawyer" element={<RegisterLawyer />} />
              <Route path="/sign-in" element={<SignIn />} />
              {/* Legacy auth routes → unified /sign-in (preserve query string) */}
              <Route path="/auth" element={<Auth />} />
              <Route path="/lawyer/auth" element={<LawyerAuth />} />
              <Route path="/lawyer-auth" element={<Navigate to="/sign-in" replace />} />
              <Route path="/admin/login" element={<Navigate to="/sign-in" replace />} />
              <Route path="/login" element={<Navigate to="/sign-in" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/disclaimer" element={<Disclaimer />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<AdminAuth />} />
              <Route path="/admin/setup" element={<AdminSetup />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/blogs" element={<BlogList />} />
              <Route path="/admin/blogs/new" element={<BlogEditor />} />
              <Route path="/admin/blogs/:id" element={<BlogEditor />} />
              <Route path="/admin/lawyers" element={<LawyersList />} />
              <Route path="/admin/lawyers/new" element={<LawyerEditor />} />
              <Route path="/admin/lawyers/:id" element={<LawyerEditor />} />
              <Route path="/admin/contacts" element={<ContactsList />} />
              <Route path="/admin/registrations" element={<RegistrationsQueue />} />
              <Route path="/admin/kpis" element={<KpiDashboard />} />
              <Route path="/admin/payments" element={<PaymentsAdmin />} />
              
              {/* White-label subdomain preview (path fallback) */}
              <Route path="/p/:slug" element={<SubdomainPreview />} />

              {/* Lawyer + Admin subdomain management */}
              <Route path="/my-web-presence" element={<MyWebPresence />} />
              <Route path="/admin/subdomains" element={<SubdomainsAdmin />} />

              {/* SEO landing pages: /criminal-lawyer-allahabad, /divorce-lawyer-lucknow, /cheque-bounce-lawyer-india etc. */}
              <Route path="/:slug" element={<PracticeAreaLanding />} />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AdProvider>
    </QueryClientProvider>
  </HelmetProvider>
  );
};

export default App;
