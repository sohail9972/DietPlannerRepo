import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import NutritionOverview from "@/components/nutrition/nutrition-overview";
import MealSection from "@/components/meals/meal-section";
import FoodSearchModal from "@/components/meals/food-search-modal";
import WeeklyCalendar from "@/components/planning/weekly-calendar";
import { formatDate, formatDisplayDate, getWeekStart } from "@/lib/date-utils";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MealPlanWithItems, MealTypeNutrition } from "@shared/schema";

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekStart, setWeekStart] = useState(getWeekStart(new Date()));
  const [isAddFoodModalOpen, setIsAddFoodModalOpen] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<string>("");
  const [currentMealPlanId, setCurrentMealPlanId] = useState<string>("");

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const dateStr = formatDate(selectedDate);

  // Ensure meal plan exists for the selected date
  const ensureMealPlanMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/meal-plans/ensure", {
        date: dateStr,
        userId: "default"
      });
      return response.json();
    },
  });

  const { data: mealPlan } = useQuery<MealPlanWithItems>({
    queryKey: ['/api/meal-plans', dateStr],
    queryFn: async () => {
      // First try to get existing meal plan
      try {
        const response = await fetch(`/api/meal-plans/${dateStr}`);
        if (response.ok) {
          return response.json();
        }
      } catch (error) {
        // If no meal plan exists, create one
      }
      
      // Create new meal plan if none exists
      const result = await ensureMealPlanMutation.mutateAsync();
      return result;
    },
  });

  const { data: mealTypeNutrition = [] } = useQuery<MealTypeNutrition[]>({
    queryKey: ['/api/nutrition/meals', dateStr],
  });

  const handleAddFood = (mealType: string) => {
    if (!mealPlan) {
      toast({
        title: "Error",
        description: "Please wait for the meal plan to load.",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedMealType(mealType);
    setCurrentMealPlanId(mealPlan.id);
    setIsAddFoodModalOpen(true);
  };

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
    setSelectedDate(date);
    setWeekStart(getWeekStart(date));
  };

  const copyYesterdayMutation = useMutation({
    mutationFn: async () => {
      const yesterday = new Date(selectedDate);
      yesterday.setDate(selectedDate.getDate() - 1);
      const yesterdayStr = formatDate(yesterday);
      
      // Get yesterday's meal plan
      const response = await fetch(`/api/meal-plans/${yesterdayStr}`);
      if (!response.ok) {
        throw new Error("No meal plan found for yesterday");
      }
      
      const yesterdayPlan: MealPlanWithItems = await response.json();
      
      // Copy each meal item to today
      for (const item of yesterdayPlan.items) {
        await apiRequest("POST", "/api/meal-items", {
          mealPlanId: mealPlan!.id,
          foodId: item.foodId,
          mealType: item.mealType,
          quantity: item.quantity,
          order: item.order,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans", dateStr] });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
      toast({
        title: "Success",
        description: "Yesterday's meal plan has been copied to today.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to copy yesterday's meal plan.",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Today's Meal Plan</h2>
              <p className="text-gray-500 mt-1">{formatDisplayDate(selectedDate)}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => handleAddFood('breakfast')}
                className="bg-secondary text-white hover:bg-secondary/90"
              >
                <i className="fas fa-plus mr-2"></i>
                Add Food
              </Button>
              <Button 
                variant="outline"
                onClick={() => copyYesterdayMutation.mutate()}
                disabled={copyYesterdayMutation.isPending}
              >
                <i className="fas fa-copy mr-2"></i>
                Copy Yesterday
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          
          {/* Nutrition Overview Sidebar */}
          <div className="xl:col-span-1">
            <NutritionOverview date={selectedDate} />
          </div>

          {/* Main Content */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* Meal Planning Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {mealTypeNutrition.map((mealData) => (
                <MealSection
                  key={mealData.mealType}
                  mealData={mealData}
                  onAddFood={handleAddFood}
                />
              ))}
            </div>

            {/* Weekly Overview */}
            <WeeklyCalendar
              weekStart={weekStart}
              onWeekChange={handleWeekChange}
              onDateSelect={handleDateSelect}
            />
          </div>
        </div>
      </div>

      {/* Food Search Modal */}
      <FoodSearchModal
        isOpen={isAddFoodModalOpen}
        onClose={() => setIsAddFoodModalOpen(false)}
        mealPlanId={currentMealPlanId}
        mealType={selectedMealType}
      />
    </div>
  );
}
