import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserGoalsSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserGoals } from "@shared/schema";
import { z } from "zod";

const formSchema = insertUserGoalsSchema.extend({
  targetCalories: z.coerce.number().min(1000).max(5000),
  targetProtein: z.coerce.number().min(50).max(500),
  targetCarbs: z.coerce.number().min(100).max(800),
  targetFat: z.coerce.number().min(20).max(200),
  targetWater: z.coerce.number().min(6).max(15),
});

const goalRecommendations = {
  calories: {
    sedentary: { male: 2200, female: 1800 },
    active: { male: 2800, female: 2200 },
    description: "Based on activity level and gender"
  },
  protein: {
    description: "0.8-1.2g per kg body weight for general health, 1.6-2.2g for muscle building"
  },
  carbs: {
    description: "45-65% of total calories, prioritize complex carbohydrates"
  },
  fat: {
    description: "20-35% of total calories, focus on healthy fats"
  },
  water: {
    description: "8-12 glasses per day, adjust based on activity and climate"
  }
};

export default function Goals() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: goals, isLoading } = useQuery<UserGoals>({
    queryKey: ['/api/goals'],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: "default",
      targetCalories: goals?.targetCalories || 2000,
      targetProtein: goals?.targetProtein || 150,
      targetCarbs: goals?.targetCarbs || 250,
      targetFat: goals?.targetFat || 65,
      targetWater: goals?.targetWater || 8,
    },
  });

  // Update form when goals data is loaded
  React.useEffect(() => {
    if (goals) {
      form.reset({
        userId: goals.userId,
        targetCalories: goals.targetCalories,
        targetProtein: goals.targetProtein,
        targetCarbs: goals.targetCarbs,
        targetFat: goals.targetFat,
        targetWater: goals.targetWater,
      });
    }
  }, [goals, form]);

  const updateGoalsMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      await apiRequest("POST", "/api/goals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
      toast({
        title: "Success",
        description: "Your nutrition goals have been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update goals. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    updateGoalsMutation.mutate(data);
  };

  const calculateMacroCalories = () => {
    const protein = form.watch("targetProtein") || 0;
    const carbs = form.watch("targetCarbs") || 0;
    const fat = form.watch("targetFat") || 0;
    
    return {
      protein: protein * 4,
      carbs: carbs * 4,
      fat: fat * 9,
      total: (protein * 4) + (carbs * 4) + (fat * 9)
    };
  };

  const macroCalories = calculateMacroCalories();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          </div>
        </header>
        <div className="p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {Array.from({ length: 3 }, (_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-10 bg-gray-200 rounded"></div>
                      <div className="h-10 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Nutrition Goals</h2>
              <p className="text-gray-500 mt-1">Set your daily nutrition targets</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Current Goals Overview */}
          {goals && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                    <i className="fas fa-fire text-accent mr-2"></i>
                    Daily Calories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{goals.targetCalories}</div>
                  <p className="text-xs text-gray-500 mt-1">calories per day</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                    <i className="fas fa-dumbbell text-error mr-2"></i>
                    Protein Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{goals.targetProtein}g</div>
                  <p className="text-xs text-gray-500 mt-1">protein per day</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                    <i className="fas fa-seedling text-primary mr-2"></i>
                    Carbs Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{goals.targetCarbs}g</div>
                  <p className="text-xs text-gray-500 mt-1">carbs per day</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
                    <i className="fas fa-tint text-secondary mr-2"></i>
                    Water Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{goals.targetWater}</div>
                  <p className="text-xs text-gray-500 mt-1">glasses per day</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Goals Form */}
          <Card>
            <CardHeader>
              <CardTitle>Update Your Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  {/* Calories */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <i className="fas fa-fire text-accent mr-2"></i>
                      Daily Calorie Target
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="targetCalories"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Calories per day</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              placeholder="2000"
                              className="max-w-xs"
                            />
                          </FormControl>
                          <FormDescription>
                            {goalRecommendations.calories.description}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Recommendations:</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium">Sedentary Activity</p>
                          <p className="text-gray-600">Male: 2,200 cal • Female: 1,800 cal</p>
                        </div>
                        <div>
                          <p className="font-medium">Active Lifestyle</p>
                          <p className="text-gray-600">Male: 2,800 cal • Female: 2,200 cal</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Macronutrients */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Macronutrient Targets</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="targetProtein"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <i className="fas fa-dumbbell text-error mr-2"></i>
                              Protein (grams)
                            </FormLabel>
                            <FormControl>
                              <Input type="number" {...field} placeholder="150" />
                            </FormControl>
                            <FormDescription>
                              {macroCalories.protein} calories ({macroCalories.total > 0 ? Math.round((macroCalories.protein / macroCalories.total) * 100) : 0}%)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="targetCarbs"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <i className="fas fa-seedling text-primary mr-2"></i>
                              Carbohydrates (grams)
                            </FormLabel>
                            <FormControl>
                              <Input type="number" {...field} placeholder="250" />
                            </FormControl>
                            <FormDescription>
                              {macroCalories.carbs} calories ({macroCalories.total > 0 ? Math.round((macroCalories.carbs / macroCalories.total) * 100) : 0}%)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="targetFat"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center">
                              <i className="fas fa-oil-can text-accent mr-2"></i>
                              Fat (grams)
                            </FormLabel>
                            <FormControl>
                              <Input type="number" {...field} placeholder="65" />
                            </FormControl>
                            <FormDescription>
                              {macroCalories.fat} calories ({macroCalories.total > 0 ? Math.round((macroCalories.fat / macroCalories.total) * 100) : 0}%)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Macro Guidelines:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• <strong>Protein:</strong> 0.8-1.2g per kg body weight (general health), 1.6-2.2g (muscle building)</li>
                        <li>• <strong>Carbohydrates:</strong> 45-65% of total calories, prioritize complex carbs</li>
                        <li>• <strong>Fat:</strong> 20-35% of total calories, focus on healthy unsaturated fats</li>
                      </ul>
                    </div>

                    {macroCalories.total > 0 && (
                      <div className="bg-yellow-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Macro Breakdown:</h4>
                        <p className="text-sm text-gray-600">
                          Your current macro targets equal <strong>{macroCalories.total} calories</strong>.
                          {Math.abs(macroCalories.total - (form.watch("targetCalories") || 0)) > 50 && (
                            <span className="text-orange-600">
                              {" "}This differs from your calorie target by {Math.abs(macroCalories.total - (form.watch("targetCalories") || 0))} calories.
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Hydration */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                      <i className="fas fa-tint text-secondary mr-2"></i>
                      Hydration Goal
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="targetWater"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Glasses of water per day</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              placeholder="8"
                              className="max-w-xs"
                            />
                          </FormControl>
                          <FormDescription>
                            {goalRecommendations.water.description}
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end space-x-4 pt-6 border-t">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => form.reset()}
                    >
                      Reset
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={updateGoalsMutation.isPending}
                      className="bg-primary text-white hover:bg-primary/90"
                    >
                      {updateGoalsMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Updating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save mr-2"></i>
                          Save Goals
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Additional Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <i className="fas fa-lightbulb text-yellow-500 mr-2"></i>
                Tips for Setting Goals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Getting Started</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Start with conservative goals you can maintain</li>
                    <li>• Adjust gradually based on your progress</li>
                    <li>• Consider your activity level and lifestyle</li>
                    <li>• Consult a nutritionist for personalized advice</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Goal Setting</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Weight loss: Create a moderate calorie deficit</li>
                    <li>• Muscle gain: Increase protein and maintain surplus</li>
                    <li>• Maintenance: Balance calories with expenditure</li>
                    <li>• Track consistently for best results</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
