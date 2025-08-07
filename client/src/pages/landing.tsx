import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Welcome to <span className="text-green-600">NutriPlan</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Your comprehensive diet planning and nutrition tracking application
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <i className="fas fa-utensils text-2xl text-green-600"></i>
              </div>
              <CardTitle>Meal Planning</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Plan your daily meals with our comprehensive food database and intelligent recommendations.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <i className="fas fa-chart-line text-2xl text-blue-600"></i>
              </div>
              <CardTitle>Nutrition Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Track your daily nutrition intake with detailed macro and micronutrient analysis.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <i className="fas fa-bullseye text-2xl text-purple-600"></i>
              </div>
              <CardTitle>Goal Setting</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Set and achieve your health goals with personalized nutrition targets and progress tracking.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button 
            size="lg" 
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg"
            onClick={() => window.location.href = '/api/login'}
          >
            Get Started - Sign In
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Secure authentication provided by Replit
          </p>
        </div>

        <div className="mt-16 bg-white rounded-lg p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-center mb-6">Features</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>40+ pre-loaded food items with nutritional data</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Daily and weekly meal planning</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Macro tracking with visual progress rings</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Water intake monitoring</span>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Searchable food database</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Custom nutrition goals</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Meal templates for quick planning</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-check-circle text-green-500"></i>
                <span>Weekly nutrition analytics</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}