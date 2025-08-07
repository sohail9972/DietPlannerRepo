import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MealItem, Food } from "@shared/schema";

interface FoodItemProps {
  item: MealItem & { food: Food };
  onEdit?: () => void;
}

export default function FoodItem({ item, onEdit }: FoodItemProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/meal-items/${item.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
      toast({
        title: "Food removed",
        description: `${item.food.name} has been removed from your meal plan.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove food item. Please try again.",
        variant: "destructive",
      });
    },
  });

  const totalCalories = Math.round(item.food.caloriesPerUnit * item.quantity);

  return (
    <div className="food-item bg-gray-50 rounded-lg p-3 mb-3 last:mb-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <i className="fas fa-grip-vertical text-gray-400"></i>
          <div className="flex-1">
            <p className="font-medium text-gray-900">{item.food.name}</p>
            <p className="text-sm text-gray-500">
              {item.quantity > 1 ? `${item.quantity}x ` : ""}{item.food.unit} • {totalCalories} cal
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="text-gray-400 hover:text-blue-500 p-1"
            >
              <i className="fas fa-edit"></i>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
            className="text-gray-400 hover:text-red-500 p-1"
          >
            <i className="fas fa-times"></i>
          </Button>
        </div>
      </div>
    </div>
  );
}
