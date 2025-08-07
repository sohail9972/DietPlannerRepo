import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import MealSection from "@/components/meals/meal-section";
import FoodSearchModal from "@/components/meals/food-search-modal";
import { formatDate, formatDisplayDate } from "@/lib/date-utils";
import type { MealPlanWithItems, MealTypeNutrition } from "@shared/schema";

export default function DailyPlans() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isAddFoodModalOpen, setIsAddFoodModalOpen] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<string>("");
  const [currentMealPlanId, setCurrentMealPlanId] = useState<string>("");

  const dateStr = formatDate(selectedDate);

  const { data: mealPlan } = useQuery<MealPlanWithItems>({
    queryKey: ['/api/meal-plans', dateStr],
  });

  const { data: mealTypeNutrition = [] } = useQuery<MealTypeNutrition[]>({
    queryKey: ['/api/nutrition/meals', dateStr],
  });

  const handleAddFood = (mealType: string) => {
    if (!mealPlan) return;
    
    setSelectedMealType(mealType);
    setCurrentMealPlanId(mealPlan.id);
    setIsAddFoodModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Daily Meal Plans</h2>
              <p className="text-gray-500 mt-1">Plan and view meals for any date</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Calendar Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Select Date</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>
          </div>

          {/* Meal Plans */}
          <div className="lg:col-span-3">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {formatDisplayDate(selectedDate)}
              </h3>
              {mealPlan ? (
                <p className="text-gray-500">
                  {mealPlan.items.length} food items planned
                </p>
              ) : (
                <p className="text-gray-500">No meal plan for this date</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mealTypeNutrition.map((mealData) => (
                <MealSection
                  key={mealData.mealType}
                  mealData={mealData}
                  onAddFood={handleAddFood}
                />
              ))}
            </div>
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
