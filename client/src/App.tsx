import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import DailyPlans from "@/pages/daily-plans";
import WeeklyOverview from "@/pages/weekly-overview";
import FoodDatabase from "@/pages/food-database";
import Goals from "@/pages/goals";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/dashboard">
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 overflow-hidden">
                <Dashboard />
              </main>
            </div>
          </Route>
          <Route path="/daily-plans">
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 overflow-hidden">
                <DailyPlans />
              </main>
            </div>
          </Route>
          <Route path="/weekly-overview">
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 overflow-hidden">
                <WeeklyOverview />
              </main>
            </div>
          </Route>
          <Route path="/food-database">
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 overflow-hidden">
                <FoodDatabase />
              </main>
            </div>
          </Route>
          <Route path="/goals">
            <div className="flex min-h-screen">
              <Sidebar />
              <main className="flex-1 overflow-hidden">
                <Goals />
              </main>
            </div>
          </Route>
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
