import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import Home from "@/pages/Home";
import Menu from "@/pages/Menu";
import MealPlan from "@/pages/MealPlan";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

function useAuthStatus() {
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: () => fetch("/api/auth/user", { credentials: "include" }).then(r => r.ok ? r.json() : null),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
  return { user: user ?? null, isLoading };
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuthStatus();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground font-serif italic">Setting the table...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Redirect to="/login" />;
  return <Component />;
}

function Router() {
  const { user, isLoading } = useAuthStatus();

  return (
    <Switch>
      <Route path="/login">
        {!isLoading && user ? <Redirect to="/" /> : <Login />}
      </Route>
      <Route path="/register">
        {!isLoading && user ? <Redirect to="/" /> : <Register />}
      </Route>
      <Route>
        <div className="min-h-screen flex flex-col font-sans bg-background text-foreground">
          <Navigation />
          <main className="flex-1">
            <Switch>
              <Route path="/" component={() => <ProtectedRoute component={Home} />} />
              <Route path="/menu" component={() => <ProtectedRoute component={Menu} />} />
              <Route path="/meal-plan" component={() => <ProtectedRoute component={MealPlan} />} />
              <Route path="/profile" component={() => <ProtectedRoute component={Profile} />} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
