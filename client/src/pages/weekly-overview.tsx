import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import WeeklyCalendar from "@/components/planning/weekly-calendar";
import { formatDate, getWeekStart, getWeekDates, formatWeekRange } from "@/lib/date-utils";
import { getProgressStatus, getStatusColor } from "@/lib/nutrition";
import type { DailyNutrition, UserGoals } from "@shared/schema";

export default function WeeklyOverview() {
  const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));
  
  const { data: goals } = useQuery<UserGoals>({
    queryKey: ['/api/goals'],
  });

  const { data: weeklyNutrition } = useQuery<{ date: string; nutrition: DailyNutrition }[]>({
    queryKey: ['/api/nutrition/weekly', formatDate(weekStart)],
  });

  const handleWeekChange = (direction: 'prev' | 'next') => {
    const newWeekStart = new Date(weekStart);
    if (direction === 'prev') {
      newWeekStart.setDate(weekStart.getDate() - 7);
    } else {
      newWeekStart.setDate(weekStart.getDate() + 7);
    }
    setWeekStart(newWeekStart);
  };

  const handleDateSelect = (date: Date) => {
    // Navigate to daily plans for selected date
    window.location.href = '/daily-plans';
  };

  const weekDates = getWeekDates(weekStart);
  const weekRange = formatWeekRange(weekStart);

  // Calculate weekly averages
  const weeklyAverage = weeklyNutrition?.reduce(
    (acc, day) => ({
      calories: acc.calories + day.nutrition.calories,
      protein: acc.protein + day.nutrition.protein,
      carbs: acc.carbs + day.nutrition.carbs,
      fat: acc.fat + day.nutrition.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const daysWithData = weeklyNutrition?.filter(day => day.nutrition.calories > 0).length || 0;
  const avgCalories = weeklyAverage && daysWithData > 0 ? Math.round(weeklyAverage.calories / daysWithData) : 0;
  const avgProtein = weeklyAverage && daysWithData > 0 ? Math.round(weeklyAverage.protein / daysWithData) : 0;
  const avgCarbs = weeklyAverage && daysWithData > 0 ? Math.round(weeklyAverage.carbs / daysWithData) : 0;
  const avgFat = weeklyAverage && daysWithData > 0 ? Math.round(weeklyAverage.fat / daysWithData) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Weekly Overview</h2>
              <p className="text-gray-500 mt-1">Track your nutrition progress across the week</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => handleWeekChange('prev')}
              >
                <i className="fas fa-chevron-left mr-2"></i>
                Previous Week
              </Button>
              <Button
                variant="outline"
                onClick={() => handleWeekChange('next')}
              >
                Next Week
                <i className="fas fa-chevron-right ml-2"></i>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        
        {/* Weekly Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Daily Calories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{avgCalories}</div>
              <p className="text-xs text-gray-500 mt-1">
                {goals ? `Target: ${goals.targetCalories}` : ''}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Protein</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{avgProtein}g</div>
              <p className="text-xs text-gray-500 mt-1">
                {goals ? `Target: ${goals.targetProtein}g` : ''}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Carbs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{avgCarbs}g</div>
              <p className="text-xs text-gray-500 mt-1">
                {goals ? `Target: ${goals.targetCarbs}g` : ''}
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg Fat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{avgFat}g</div>
              <p className="text-xs text-gray-500 mt-1">
                {goals ? `Target: ${goals.targetFat}g` : ''}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Weekly Calendar */}
        <WeeklyCalendar
          weekStart={weekStart}
          onWeekChange={handleWeekChange}
          onDateSelect={handleDateSelect}
        />

        {/* Daily Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Breakdown - {weekRange}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {weekDates.map((date, index) => {
                const dateStr = formatDate(date);
                const dayData = weeklyNutrition?.find(d => d.date === dateStr);
                const nutrition = dayData?.nutrition;
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                const hasData = nutrition && nutrition.calories > 0;

                return (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 text-center">
                        <div className="text-sm font-medium text-gray-900">{dayName}</div>
                        <div className="text-xs text-gray-500">{date.getDate()}</div>
                      </div>
                      
                      {hasData ? (
                        <div className="flex items-center space-x-6 text-sm">
                          <div>
                            <span className="font-medium">{Math.round(nutrition.calories)}</span>
                            <span className="text-gray-500 ml-1">cal</span>
                          </div>
                          <div>
                            <span className="font-medium">{Math.round(nutrition.protein)}</span>
                            <span className="text-gray-500 ml-1">P</span>
                          </div>
                          <div>
                            <span className="font-medium">{Math.round(nutrition.carbs)}</span>
                            <span className="text-gray-500 ml-1">C</span>
                          </div>
                          <div>
                            <span className="font-medium">{Math.round(nutrition.fat)}</span>
                            <span className="text-gray-500 ml-1">F</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-400">No meal plan</div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {hasData && goals && (
                        <div className={`text-sm font-medium ${getStatusColor(getProgressStatus(Math.round((nutrition.calories / goals.targetCalories) * 100)))}`}>
                          {getProgressStatus(Math.round((nutrition.calories / goals.targetCalories) * 100))}
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDateSelect(date)}
                        className="text-gray-400 hover:text-primary"
                      >
                        <i className="fas fa-edit"></i>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
