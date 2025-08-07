import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate, getWeekDates, formatWeekRange, isToday } from "@/lib/date-utils";
import { getProgressStatus, getStatusColor } from "@/lib/nutrition";
import MacroRing from "../nutrition/macro-ring";
import type { DailyNutrition, UserGoals } from "@shared/schema";

interface WeeklyCalendarProps {
  weekStart: Date;
  onWeekChange: (direction: 'prev' | 'next') => void;
  onDateSelect: (date: Date) => void;
}

export default function WeeklyCalendar({ weekStart, onWeekChange, onDateSelect }: WeeklyCalendarProps) {
  const weekDates = getWeekDates(weekStart);
  const weekRange = formatWeekRange(weekStart);

  const { data: goals } = useQuery<UserGoals>({
    queryKey: ['/api/goals'],
  });

  const { data: weeklyNutrition } = useQuery<{ date: string; nutrition: DailyNutrition }[]>({
    queryKey: ['/api/nutrition/weekly', formatDate(weekStart)],
  });

  const getDayNutrition = (date: Date) => {
    const dateStr = formatDate(date);
    return weeklyNutrition?.find(d => d.date === dateStr)?.nutrition;
  };

  const getCaloriePercentage = (nutrition: DailyNutrition | undefined) => {
    if (!nutrition || !goals) return 0;
    return Math.round((nutrition.calories / goals.targetCalories) * 100);
  };

  const getDayStatus = (nutrition: DailyNutrition | undefined) => {
    const percentage = getCaloriePercentage(nutrition);
    return getProgressStatus(percentage);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>This Week Overview</CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onWeekChange('prev')}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <i className="fas fa-chevron-left"></i>
            </Button>
            <span className="text-sm font-medium text-gray-700 min-w-[120px] text-center">
              {weekRange}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onWeekChange('next')}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <i className="fas fa-chevron-right"></i>
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-7 gap-4">
          {weekDates.map((date, index) => {
            const nutrition = getDayNutrition(date);
            const percentage = getCaloriePercentage(nutrition);
            const status = getDayStatus(nutrition);
            const statusColor = getStatusColor(status);
            const calories = nutrition ? Math.round(nutrition.calories) : 0;
            const hasData = nutrition && nutrition.calories > 0;
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNumber = date.getDate();

            return (
              <div key={index} className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => onDateSelect(date)}
                  className={`p-4 rounded-lg border w-full h-auto hover:border-primary transition-colors ${
                    isToday(date) ? 'border-primary bg-primary/5' : 'border-gray-200'
                  }`}
                >
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-900">{dayName}</p>
                    
                    {hasData ? (
                      <MacroRing
                        percentage={percentage}
                        value={String(dayNumber)}
                        color={status === 'over' ? 'error' : status === 'perfect' ? 'primary' : 'accent'}
                        className="mx-auto"
                      />
                    ) : (
                      <div className="w-12 h-12 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-gray-400">{dayNumber}</span>
                      </div>
                    )}
                    
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">{calories > 0 ? `${calories} cal` : 'Plan'}</p>
                      {hasData && (
                        <p className={`text-xs capitalize ${statusColor}`}>{status}</p>
                      )}
                    </div>
                  </div>
                </Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
