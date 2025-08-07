import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MacroRing from "./macro-ring";
import { formatDate } from "@/lib/date-utils";
import { calculateMacroPercentages, getRemainingNutrition } from "@/lib/nutrition";
import type { DailyNutrition, UserGoals, WaterTracking } from "@shared/schema";

interface NutritionOverviewProps {
  date: Date;
}

export default function NutritionOverview({ date }: NutritionOverviewProps) {
  const dateStr = formatDate(date);
  
  const { data: goals } = useQuery<UserGoals>({
    queryKey: ['/api/goals'],
  });

  const { data: nutrition } = useQuery<DailyNutrition>({
    queryKey: ['/api/nutrition/daily', dateStr],
  });

  const { data: waterTracking } = useQuery<WaterTracking>({
    queryKey: ['/api/water', dateStr],
  });

  if (!goals || !nutrition) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              <div className="h-2 bg-gray-200 rounded"></div>
              <div className="flex space-x-4">
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const percentages = calculateMacroPercentages(nutrition, goals);
  const remaining = getRemainingNutrition(nutrition, goals);
  const waterConsumed = waterTracking?.glassesConsumed || 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Daily Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Calories Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Calories</span>
              <span className="text-sm text-gray-500">
                {Math.round(nutrition.calories)} / {goals.targetCalories}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-accent h-2 rounded-full" 
                style={{ width: `${Math.min(percentages.calories, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">{remaining.calories} remaining</p>
          </div>

          {/* Macros */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <MacroRing 
                percentage={percentages.protein} 
                value={`${Math.round(nutrition.protein)}g`}
                color="error"
                className="mx-auto mb-2"
              />
              <p className="text-xs font-medium text-gray-700">Protein</p>
              <p className="text-xs text-gray-500">{percentages.protein}%</p>
            </div>
            <div className="text-center">
              <MacroRing 
                percentage={percentages.carbs} 
                value={`${Math.round(nutrition.carbs)}g`}
                color="primary"
                className="mx-auto mb-2"
              />
              <p className="text-xs font-medium text-gray-700">Carbs</p>
              <p className="text-xs text-gray-500">{percentages.carbs}%</p>
            </div>
            <div className="text-center">
              <MacroRing 
                percentage={percentages.fat} 
                value={`${Math.round(nutrition.fat)}g`}
                color="accent"
                className="mx-auto mb-2"
              />
              <p className="text-xs font-medium text-gray-700">Fat</p>
              <p className="text-xs text-gray-500">{percentages.fat}%</p>
            </div>
          </div>

          {/* Hydration */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                <i className="fas fa-tint text-secondary mr-2"></i>
                Water
              </span>
              <span className="text-sm text-gray-500">
                {waterConsumed} / {goals.targetWater} glasses
              </span>
            </div>
            <div className="flex space-x-1">
              {Array.from({ length: goals.targetWater }, (_, i) => (
                <div 
                  key={i}
                  className={`flex-1 h-2 rounded-full ${
                    i < waterConsumed ? 'bg-secondary' : 'bg-gray-200'
                  }`}
                ></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            <i className="fas fa-magic text-primary mr-3"></i>
            Auto-generate plan
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <i className="fas fa-history text-secondary mr-3"></i>
            Use template
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <i className="fas fa-share-alt text-accent mr-3"></i>
            Share plan
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
