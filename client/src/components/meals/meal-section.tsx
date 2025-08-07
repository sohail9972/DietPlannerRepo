import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import FoodItem from "./food-item";
import { formatMacros } from "@/lib/nutrition";
import type { MealTypeNutrition } from "@shared/schema";

interface MealSectionProps {
  mealData: MealTypeNutrition;
  onAddFood: (mealType: string) => void;
}

const mealConfig = {
  breakfast: { icon: "fas fa-sun", color: "warning", label: "Breakfast" },
  lunch: { icon: "fas fa-utensils", color: "accent", label: "Lunch" },
  dinner: { icon: "fas fa-moon", color: "primary", label: "Dinner" },
  snacks: { icon: "fas fa-cookie-bite", color: "secondary", label: "Snacks" },
};

export default function MealSection({ mealData, onAddFood }: MealSectionProps) {
  const config = mealConfig[mealData.mealType as keyof typeof mealConfig] || mealConfig.breakfast;
  const calories = Math.round(mealData.nutrition.calories);

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 bg-${config.color}/20 rounded-lg flex items-center justify-center`}>
              <i className={`${config.icon} text-${config.color}`}></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{config.label}</h3>
          </div>
          <span className="text-sm text-gray-500 font-mono">{calories} cal</span>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="drag-zone border-2 border-dashed border-gray-200 rounded-lg p-4 mb-4">
          {mealData.items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-plus-circle text-2xl mb-2"></i>
              <p>Add foods to this meal</p>
            </div>
          ) : (
            mealData.items.map((item) => (
              <FoodItem key={item.id} item={item} />
            ))
          )}
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            <i className="fas fa-chart-bar text-primary mr-1"></i>
            {formatMacros(mealData.nutrition)}
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onAddFood(mealData.mealType)}
            className="text-secondary hover:text-secondary/80 font-medium"
          >
            <i className="fas fa-plus mr-1"></i>
            Add food
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
