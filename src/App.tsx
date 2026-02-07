import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AdProvider } from "@/contexts/AdContext";
import Index from "./pages/Index";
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
import AdminDashboard from "./pages/admin/AdminDashboard";
import BlogEditor from "./pages/admin/BlogEditor";
import BlogList from "./pages/admin/BlogList";
import LawyersList from "./pages/admin/LawyersList";
import LawyerEditor from "./pages/admin/LawyerEditor";
import LawyersDirectory from "./pages/LawyersDirectory";
import LawyersDirectoryPage from "./pages/LawyersDirectoryPage";
import LawyerProfile from "./pages/LawyerProfile";

const queryClient = new QueryClient();

const App = () => (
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
              
              {/* Legacy city landing pages */}
              <Route path="/lawyers/:city" element={<CityLanding />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<AdminAuth />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/blogs" element={<BlogList />} />
              <Route path="/admin/blogs/new" element={<BlogEditor />} />
              <Route path="/admin/blogs/:id" element={<BlogEditor />} />
              <Route path="/admin/lawyers" element={<LawyersList />} />
              <Route path="/admin/lawyers/new" element={<LawyerEditor />} />
              <Route path="/admin/lawyers/:id" element={<LawyerEditor />} />
              
              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AdProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
