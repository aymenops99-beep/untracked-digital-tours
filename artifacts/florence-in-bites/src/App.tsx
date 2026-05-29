import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import NotFound from "@/pages/not-found";

import Welcome from "@/pages/Welcome";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import MyTours from "@/pages/MyTours";
import TourExperience from "@/pages/TourExperience";
import AdminToursList from "@/pages/admin/AdminToursList";
import AdminTourEditor from "@/pages/admin/AdminTourEditor";
import AdminUsersList from "@/pages/admin/AdminUsersList";
import Complete from "@/pages/Complete";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Welcome} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      
      {/* Protected User Routes */}
      <Route path="/tours">
        <ProtectedRoute>
          <MyTours />
        </ProtectedRoute>
      </Route>
      <Route path="/tours/:id">
        <ProtectedRoute>
          <TourExperience />
        </ProtectedRoute>
      </Route>
      <Route path="/complete">
        <ProtectedRoute>
          <Complete />
        </ProtectedRoute>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute requireAdmin>
          <AdminToursList />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/tours">
        <ProtectedRoute requireAdmin>
          <AdminToursList />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/tours/:id">
        <ProtectedRoute requireAdmin>
          <AdminTourEditor />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute requireAdmin>
          <AdminUsersList />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;