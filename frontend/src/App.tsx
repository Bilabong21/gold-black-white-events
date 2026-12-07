import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ChurchCategories from "./pages/ChurchCategories";
import CategoryDetail from "./pages/CategoryDetail";
import PostCategoryEvent from "./pages/PostCategoryEvent";
import Branches from "./pages/Branches";
import Complaints from "./pages/Complaints";
import ChurchCalendar from "./pages/ChurchCalendar";
import SpiritualResources from "./pages/SpiritualResources";
import NotFound from "./pages/NotFound";

// Frontend live updates: poll active queries so anything an admin adds
// (events, branches, groups, committee members) shows up automatically
// without a manual page refresh.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchInterval: 10_000, // re-fetch every 10 seconds while a page is open
      staleTime: 5_000,
      refetchOnWindowFocus: true,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/categories" element={<ChurchCategories />} />
            <Route path="/categories/:categoryId" element={<CategoryDetail />} />
            <Route path="/categories/:categoryId/post" element={<PostCategoryEvent />} />
            <Route path="/branches" element={<Branches />} />
            <Route path="/calendar" element={<ChurchCalendar />} />
            <Route path="/complaints" element={<Complaints />} />
            <Route path="/spiritual-resources" element={<SpiritualResources />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
