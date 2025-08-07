import type { DailyNutrition, UserGoals } from "@shared/schema";

export function calculateMacroPercentages(nutrition: DailyNutrition, goals: UserGoals) {
  return {
    protein: goals.targetProtein > 0 ? Math.round((nutrition.protein / goals.targetProtein) * 100) : 0,
    carbs: goals.targetCarbs > 0 ? Math.round((nutrition.carbs / goals.targetCarbs) * 100) : 0,
    fat: goals.targetFat > 0 ? Math.round((nutrition.fat / goals.targetFat) * 100) : 0,
    calories: goals.targetCalories > 0 ? Math.round((nutrition.calories / goals.targetCalories) * 100) : 0,
  };
}

export function getRemainingNutrition(nutrition: DailyNutrition, goals: UserGoals) {
  return {
    calories: Math.max(0, goals.targetCalories - nutrition.calories),
    protein: Math.max(0, goals.targetProtein - nutrition.protein),
    carbs: Math.max(0, goals.targetCarbs - nutrition.carbs),
    fat: Math.max(0, goals.targetFat - nutrition.fat),
  };
}

export function getProgressStatus(percentage: number): 'low' | 'good' | 'perfect' | 'over' {
  if (percentage < 70) return 'low';
  if (percentage < 90) return 'good';
  if (percentage <= 110) return 'perfect';
  return 'over';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'low': return 'text-orange-500';
    case 'good': return 'text-green-500';
    case 'perfect': return 'text-green-600';
    case 'over': return 'text-red-500';
    default: return 'text-gray-500';
  }
}

export function formatMacros(nutrition: DailyNutrition): string {
  return `P: ${Math.round(nutrition.protein)}g • C: ${Math.round(nutrition.carbs)}g • F: ${Math.round(nutrition.fat)}g`;
}
