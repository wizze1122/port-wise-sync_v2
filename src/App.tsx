import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ShippingSchedulePage from "./pages/ShippingSchedulePage";
import LongTermPage from "./pages/LongTermPage";
import MidTermPage from "./pages/MidTermPage";
import ShortTermPage from "./pages/ShortTermPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ShippingSchedulePage />} />
          <Route path="/long-term" element={<LongTermPage />} />
          <Route path="/mid-term" element={<MidTermPage />} />
          <Route path="/short-term" element={<ShortTermPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
