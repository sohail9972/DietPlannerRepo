import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Food } from "@shared/schema";

interface FoodSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealPlanId: string;
  mealType: string;
}

export default function FoodSearchModal({ 
  isOpen, 
  onClose, 
  mealPlanId, 
  mealType 
}: FoodSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: foods = [], isLoading } = useQuery<Food[]>({
    queryKey: searchQuery ? ['/api/foods/search', { q: searchQuery }] : ['/api/foods'],
    queryFn: async ({ queryKey }) => {
      const url = searchQuery ? `/api/foods/search?q=${encodeURIComponent(searchQuery)}` : '/api/foods';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch foods');
      return response.json();
    },
  });

  const addFoodMutation = useMutation({
    mutationFn: async (foodId: string) => {
      await apiRequest("POST", "/api/meal-items", {
        mealPlanId,
        foodId,
        mealType,
        quantity: 1,
        order: 0,
      });
    },
    onSuccess: (_, foodId) => {
      const food = foods.find(f => f.id === foodId);
      queryClient.invalidateQueries({ queryKey: ["/api/meal-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
      toast({
        title: "Food added",
        description: `${food?.name || "Food"} has been added to your ${mealType}.`,
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add food. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getIconColor = (color: string) => {
    const colorMap: Record<string, string> = {
      red: "text-red-500",
      orange: "text-orange-500", 
      yellow: "text-yellow-600",
      green: "text-green-500",
      blue: "text-blue-500",
      purple: "text-purple-500",
      pink: "text-pink-500",
      brown: "text-amber-700",
      gray: "text-gray-500",
    };
    return colorMap[color] || "text-gray-500";
  };

  const getBgColor = (color: string) => {
    const colorMap: Record<string, string> = {
      red: "bg-red-100",
      orange: "bg-orange-100",
      yellow: "bg-yellow-100", 
      green: "bg-green-100",
      blue: "bg-blue-100",
      purple: "bg-purple-100",
      pink: "bg-pink-100",
      brown: "bg-amber-100",
      gray: "bg-gray-100",
    };
    return colorMap[color] || "bg-gray-100";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Add Food to {mealType}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
            <Input
              type="text"
              placeholder="Search foods..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <ScrollArea className="h-96">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="animate-pulse p-3 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {foods.map((food) => (
                  <div
                    key={food.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer border border-gray-200"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 ${getBgColor(food.iconColor || 'gray')} rounded-lg flex items-center justify-center`}>
                        <i className={`${food.iconClass || 'fas fa-utensils'} ${getIconColor(food.iconColor || 'gray')}`}></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{food.name}</p>
                        <p className="text-sm text-gray-500">
                          {food.unit} • {Math.round(food.caloriesPerUnit)} calories
                        </p>
                        <p className="text-xs text-gray-400">
                          Protein: {Math.round(food.proteinPerUnit)}g • 
                          Carbs: {Math.round(food.carbsPerUnit)}g • 
                          Fat: {Math.round(food.fatPerUnit)}g
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => addFoodMutation.mutate(food.id)}
                      disabled={addFoodMutation.isPending}
                      className="bg-primary text-white hover:bg-primary/90"
                    >
                      <i className="fas fa-plus"></i>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
