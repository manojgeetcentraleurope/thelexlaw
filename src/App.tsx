import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import IPCExplorer from "./pages/IPCExplorer";
import { IPCSectionDetail, CrPCSectionDetail } from "./pages/SectionDetail";
import BareActsLibrary from "./pages/BareActsLibrary";
import BareActDetail from "./pages/BareActDetail";
import LegalTemplates from "./pages/LegalTemplates";
import Judgments from "./pages/Judgments";
import CaseLibrary from "./pages/CaseLibrary";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/ipc" element={<IPCExplorer />} />
          <Route path="/ipc/:section" element={<IPCSectionDetail />} />
          <Route path="/crpc/:section" element={<CrPCSectionDetail />} />
          <Route path="/bare-acts" element={<BareActsLibrary />} />
          <Route path="/bare-acts/:actId" element={<BareActDetail />} />
          <Route path="/templates" element={<LegalTemplates />} />
          <Route path="/judgments" element={<Judgments />} />
          <Route path="/case-library" element={<CaseLibrary />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
