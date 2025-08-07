import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import type { User } from "@shared/schema";

export default function Home() {
  const { user } = useAuth() as { user: User | undefined };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl font-bold text-gray-900">NutriPlan</h1>
              {user && (
                <div className="flex items-center space-x-3">
                  {user.profileImageUrl && (
                    <img 
                      src={user.profileImageUrl} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  )}
                  <span className="text-gray-700">
                    Welcome, {user.firstName || user.email || 'User'}!
                  </span>
                </div>
              )}
            </div>
            <Button 
              variant="outline"
              onClick={() => window.location.href = '/api/logout'}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Ready to plan your nutrition?
          </h2>
          <p className="text-gray-600">
            Choose from the tools below to start tracking your meals and reaching your goals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/dashboard">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                  <i className="fas fa-tachometer-alt text-xl text-blue-600"></i>
                </div>
                <CardTitle>Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  View your nutrition overview, daily progress, and quick stats.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/daily-plans">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                  <i className="fas fa-calendar-day text-xl text-green-600"></i>
                </div>
                <CardTitle>Daily Plans</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Plan your meals for today and track your daily nutrition intake.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/weekly-overview">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                  <i className="fas fa-chart-line text-xl text-purple-600"></i>
                </div>
                <CardTitle>Weekly Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Analyze your weekly nutrition trends and progress over time.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/food-database">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                  <i className="fas fa-database text-xl text-orange-600"></i>
                </div>
                <CardTitle>Food Database</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Browse and search through our comprehensive food database.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/goals">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-3">
                  <i className="fas fa-bullseye text-xl text-red-600"></i>
                </div>
                <CardTitle>Goals</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Set and adjust your nutrition and health goals.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Card className="bg-gradient-to-br from-indigo-50 to-blue-50">
            <CardHeader>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-3">
                <i className="fas fa-lightbulb text-xl text-indigo-600"></i>
              </div>
              <CardTitle className="text-indigo-900">Quick Tip</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-indigo-800 text-sm">
                Start by setting your goals, then plan your meals for the day. Check your dashboard regularly to stay on track!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}