import { 
  type Food, 
  type InsertFood,
  type MealPlan,
  type InsertMealPlan,
  type MealItem,
  type InsertMealItem,
  type UserGoals,
  type InsertUserGoals,
  type WaterTracking,
  type InsertWaterTracking,
  type MealTemplate,
  type InsertMealTemplate,
  type MealPlanWithItems,
  type DailyNutrition,
  type MealTypeNutrition,
  type User,
  type UpsertUser
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Foods
  getFoods(): Promise<Food[]>;
  getFoodById(id: string): Promise<Food | undefined>;
  createFood(food: InsertFood): Promise<Food>;
  searchFoods(query: string): Promise<Food[]>;

  // Meal Plans
  getMealPlan(date: string, userId?: string): Promise<MealPlanWithItems | undefined>;
  createMealPlan(mealPlan: InsertMealPlan): Promise<MealPlan>;
  deleteMealPlan(id: string): Promise<boolean>;

  // Meal Items
  addMealItem(mealItem: InsertMealItem): Promise<MealItem>;
  updateMealItem(id: string, updates: Partial<MealItem>): Promise<MealItem | undefined>;
  deleteMealItem(id: string): Promise<boolean>;
  getMealItemsByPlan(mealPlanId: string): Promise<(MealItem & { food: Food })[]>;

  // User Goals
  getUserGoals(userId?: string): Promise<UserGoals | undefined>;
  upsertUserGoals(goals: InsertUserGoals): Promise<UserGoals>;

  // Water Tracking
  getWaterTracking(date: string, userId?: string): Promise<WaterTracking | undefined>;
  upsertWaterTracking(tracking: InsertWaterTracking): Promise<WaterTracking>;

  // Templates
  getMealTemplates(userId?: string): Promise<MealTemplate[]>;
  createMealTemplate(template: InsertMealTemplate): Promise<MealTemplate>;

  // Analytics
  getDailyNutrition(date: string, userId?: string): Promise<DailyNutrition>;
  getWeeklyNutrition(startDate: string, userId?: string): Promise<{ date: string; nutrition: DailyNutrition }[]>;
  getMealTypeNutrition(date: string, userId?: string): Promise<MealTypeNutrition[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private foods: Map<string, Food>;
  private mealPlans: Map<string, MealPlan>;
  private mealItems: Map<string, MealItem>;
  private userGoals: Map<string, UserGoals>;
  private waterTracking: Map<string, WaterTracking>;
  private mealTemplates: Map<string, MealTemplate>;

  constructor() {
    this.users = new Map();
    this.foods = new Map();
    this.mealPlans = new Map();
    this.mealItems = new Map();
    this.userGoals = new Map();
    this.waterTracking = new Map();
    this.mealTemplates = new Map();
    
    this.initializeFoodDatabase();
    this.initializeDefaultGoals();
  }

  private initializeFoodDatabase() {
    const defaultFoods: InsertFood[] = [
      // Breakfast items
      { name: "Oatmeal", category: "grains", caloriesPerUnit: 150, proteinPerUnit: 5, carbsPerUnit: 27, fatPerUnit: 3, fiberPerUnit: 4, unit: "1 cup cooked", iconClass: "fas fa-bowl-rice", iconColor: "yellow" },
      { name: "Banana", category: "fruits", caloriesPerUnit: 105, proteinPerUnit: 1, carbsPerUnit: 27, fatPerUnit: 0.4, fiberPerUnit: 3, sugarPerUnit: 14, unit: "1 medium", iconClass: "fas fa-apple-alt", iconColor: "yellow" },
      { name: "Greek Yogurt", category: "dairy", caloriesPerUnit: 130, proteinPerUnit: 23, carbsPerUnit: 9, fatPerUnit: 0, unit: "1 cup", iconClass: "fas fa-ice-cream", iconColor: "blue" },
      { name: "Eggs", category: "protein", caloriesPerUnit: 140, proteinPerUnit: 12, carbsPerUnit: 1, fatPerUnit: 10, unit: "2 large", iconClass: "fas fa-egg", iconColor: "orange" },
      { name: "Whole Wheat Bread", category: "grains", caloriesPerUnit: 160, proteinPerUnit: 8, carbsPerUnit: 30, fatPerUnit: 2, fiberPerUnit: 6, unit: "2 slices", iconClass: "fas fa-bread-slice", iconColor: "orange" },
      
      // Lunch/Dinner proteins
      { name: "Chicken Breast", category: "protein", caloriesPerUnit: 165, proteinPerUnit: 31, carbsPerUnit: 0, fatPerUnit: 3.6, unit: "100g", iconClass: "fas fa-drumstick-bite", iconColor: "orange" },
      { name: "Salmon", category: "protein", caloriesPerUnit: 280, proteinPerUnit: 39, carbsPerUnit: 0, fatPerUnit: 12, unit: "6 oz", iconClass: "fas fa-fish", iconColor: "pink" },
      { name: "Ground Turkey", category: "protein", caloriesPerUnit: 200, proteinPerUnit: 22, carbsPerUnit: 0, fatPerUnit: 11, unit: "100g", iconClass: "fas fa-drumstick-bite", iconColor: "orange" },
      { name: "Tofu", category: "protein", caloriesPerUnit: 94, proteinPerUnit: 10, carbsPerUnit: 3, fatPerUnit: 6, unit: "100g", iconClass: "fas fa-cube", iconColor: "gray" },
      
      // Carbs
      { name: "Brown Rice", category: "grains", caloriesPerUnit: 216, proteinPerUnit: 5, carbsPerUnit: 45, fatPerUnit: 1.8, fiberPerUnit: 4, unit: "1 cup cooked", iconClass: "fas fa-seedling", iconColor: "yellow" },
      { name: "Quinoa", category: "grains", caloriesPerUnit: 222, proteinPerUnit: 8, carbsPerUnit: 39, fatPerUnit: 4, fiberPerUnit: 5, unit: "1 cup cooked", iconClass: "fas fa-seedling", iconColor: "yellow" },
      { name: "Sweet Potato", category: "vegetables", caloriesPerUnit: 112, proteinPerUnit: 2, carbsPerUnit: 26, fatPerUnit: 0.1, fiberPerUnit: 4, sugarPerUnit: 5, unit: "1 medium", iconClass: "fas fa-seedling", iconColor: "orange" },
      { name: "Pasta", category: "grains", caloriesPerUnit: 220, proteinPerUnit: 8, carbsPerUnit: 44, fatPerUnit: 1, unit: "1 cup cooked", iconClass: "fas fa-wheat-awn", iconColor: "yellow" },
      
      // Vegetables
      { name: "Broccoli", category: "vegetables", caloriesPerUnit: 55, proteinPerUnit: 4, carbsPerUnit: 11, fatPerUnit: 0.6, fiberPerUnit: 5, unit: "1 cup", iconClass: "fas fa-leaf", iconColor: "green" },
      { name: "Spinach", category: "vegetables", caloriesPerUnit: 7, proteinPerUnit: 1, carbsPerUnit: 1, fatPerUnit: 0.1, fiberPerUnit: 1, unit: "1 cup", iconClass: "fas fa-leaf", iconColor: "green" },
      { name: "Bell Peppers", category: "vegetables", caloriesPerUnit: 30, proteinPerUnit: 1, carbsPerUnit: 7, fatPerUnit: 0.3, fiberPerUnit: 2, unit: "1 medium", iconClass: "fas fa-pepper-hot", iconColor: "red" },
      { name: "Carrots", category: "vegetables", caloriesPerUnit: 25, proteinPerUnit: 0.5, carbsPerUnit: 6, fatPerUnit: 0.1, fiberPerUnit: 2, sugarPerUnit: 3, unit: "1 medium", iconClass: "fas fa-carrot", iconColor: "orange" },
      { name: "Mixed Salad", category: "vegetables", caloriesPerUnit: 20, proteinPerUnit: 2, carbsPerUnit: 4, fatPerUnit: 0.2, fiberPerUnit: 2, unit: "2 cups", iconClass: "fas fa-salad", iconColor: "green" },
      
      // Snacks & Nuts
      { name: "Almonds", category: "nuts", caloriesPerUnit: 160, proteinPerUnit: 6, carbsPerUnit: 6, fatPerUnit: 14, fiberPerUnit: 4, unit: "1 oz (23 nuts)", iconClass: "fas fa-seedling", iconColor: "brown" },
      { name: "Apple", category: "fruits", caloriesPerUnit: 95, proteinPerUnit: 0.5, carbsPerUnit: 25, fatPerUnit: 0.3, fiberPerUnit: 4, sugarPerUnit: 19, unit: "1 medium", iconClass: "fas fa-apple-alt", iconColor: "red" },
      { name: "Greek Yogurt Cup", category: "dairy", caloriesPerUnit: 100, proteinPerUnit: 15, carbsPerUnit: 6, fatPerUnit: 0, unit: "1 container", iconClass: "fas fa-ice-cream", iconColor: "blue" },
      { name: "Mixed Nuts", category: "nuts", caloriesPerUnit: 170, proteinPerUnit: 5, carbsPerUnit: 6, fatPerUnit: 15, fiberPerUnit: 3, unit: "1 oz", iconClass: "fas fa-seedling", iconColor: "brown" },
      
      // Beverages
      { name: "Green Tea", category: "beverages", caloriesPerUnit: 2, proteinPerUnit: 0.5, carbsPerUnit: 0, fatPerUnit: 0, unit: "1 cup", iconClass: "fas fa-mug-hot", iconColor: "green" },
      { name: "Coffee", category: "beverages", caloriesPerUnit: 5, proteinPerUnit: 0.3, carbsPerUnit: 1, fatPerUnit: 0, unit: "1 cup", iconClass: "fas fa-coffee", iconColor: "brown" },
      { name: "Coffee with Milk", category: "beverages", caloriesPerUnit: 35, proteinPerUnit: 2, carbsPerUnit: 4, fatPerUnit: 1, unit: "1 cup", iconClass: "fas fa-coffee", iconColor: "brown" },
      { name: "Protein Shake", category: "beverages", caloriesPerUnit: 120, proteinPerUnit: 25, carbsPerUnit: 3, fatPerUnit: 1, unit: "1 scoop", iconClass: "fas fa-dumbbell", iconColor: "blue" },
      { name: "Water", category: "beverages", caloriesPerUnit: 0, proteinPerUnit: 0, carbsPerUnit: 0, fatPerUnit: 0, unit: "1 glass", iconClass: "fas fa-tint", iconColor: "blue" },
      { name: "Sparkling Water", category: "beverages", caloriesPerUnit: 0, proteinPerUnit: 0, carbsPerUnit: 0, fatPerUnit: 0, unit: "1 bottle", iconClass: "fas fa-tint", iconColor: "blue" },
    ];

    defaultFoods.forEach(food => {
      const id = randomUUID();
      const fullFood: Food = {
        ...food,
        id,
        fiberPerUnit: food.fiberPerUnit ?? 0,
        sugarPerUnit: food.sugarPerUnit ?? 0,
        iconClass: food.iconClass ?? "fas fa-utensils",
        iconColor: food.iconColor ?? "gray"
      };
      this.foods.set(id, fullFood);
    });
  }

  private initializeDefaultGoals() {
    const defaultGoals: UserGoals = {
      id: randomUUID(),
      userId: "default",
      targetCalories: 2000,
      targetProtein: 150,
      targetCarbs: 250,
      targetFat: 65,
      targetWater: 8
    };
    this.userGoals.set("default", defaultGoals);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id || "");
    if (existingUser) {
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(updatedUser.id, updatedUser);
      return updatedUser;
    } else {
      const newUser: User = {
        id: userData.id || randomUUID(),
        email: userData.email || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(newUser.id, newUser);
      return newUser;
    }
  }

  async getFoods(): Promise<Food[]> {
    return Array.from(this.foods.values());
  }

  async getFoodById(id: string): Promise<Food | undefined> {
    return this.foods.get(id);
  }

  async createFood(insertFood: InsertFood): Promise<Food> {
    const id = randomUUID();
    const food: Food = {
      ...insertFood,
      id,
      fiberPerUnit: insertFood.fiberPerUnit ?? 0,
      sugarPerUnit: insertFood.sugarPerUnit ?? 0,
      iconClass: insertFood.iconClass ?? "fas fa-utensils",
      iconColor: insertFood.iconColor ?? "gray"
    };
    this.foods.set(id, food);
    return food;
  }

  async searchFoods(query: string): Promise<Food[]> {
    const foods = Array.from(this.foods.values());
    const lowerQuery = query.toLowerCase();
    return foods.filter(food => 
      food.name.toLowerCase().includes(lowerQuery) ||
      food.category.toLowerCase().includes(lowerQuery)
    );
  }

  async getMealPlan(date: string, userId = "default"): Promise<MealPlanWithItems | undefined> {
    const planKey = `${date}-${userId}`;
    const plan = Array.from(this.mealPlans.values()).find(p => 
      p.date === date && p.userId === userId
    );
    
    if (!plan) return undefined;
    
    const items = await this.getMealItemsByPlan(plan.id);
    return { ...plan, items };
  }

  async createMealPlan(insertMealPlan: InsertMealPlan): Promise<MealPlan> {
    const id = randomUUID();
    const mealPlan: MealPlan = {
      ...insertMealPlan,
      id,
      userId: insertMealPlan.userId ?? "default"
    };
    this.mealPlans.set(id, mealPlan);
    return mealPlan;
  }

  async deleteMealPlan(id: string): Promise<boolean> {
    // Also delete associated meal items
    const itemsToDelete = Array.from(this.mealItems.values())
      .filter(item => item.mealPlanId === id);
    itemsToDelete.forEach(item => this.mealItems.delete(item.id));
    
    return this.mealPlans.delete(id);
  }

  async addMealItem(insertMealItem: InsertMealItem): Promise<MealItem> {
    const id = randomUUID();
    const mealItem: MealItem = {
      ...insertMealItem,
      id,
      quantity: insertMealItem.quantity ?? 1,
      order: insertMealItem.order ?? 0
    };
    this.mealItems.set(id, mealItem);
    return mealItem;
  }

  async updateMealItem(id: string, updates: Partial<MealItem>): Promise<MealItem | undefined> {
    const existing = this.mealItems.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.mealItems.set(id, updated);
    return updated;
  }

  async deleteMealItem(id: string): Promise<boolean> {
    return this.mealItems.delete(id);
  }

  async getMealItemsByPlan(mealPlanId: string): Promise<(MealItem & { food: Food })[]> {
    const items = Array.from(this.mealItems.values())
      .filter(item => item.mealPlanId === mealPlanId)
      .sort((a, b) => a.order - b.order);
    
    return items.map(item => {
      const food = this.foods.get(item.foodId);
      if (!food) throw new Error(`Food not found: ${item.foodId}`);
      return { ...item, food };
    });
  }

  async getUserGoals(userId = "default"): Promise<UserGoals | undefined> {
    return this.userGoals.get(userId);
  }

  async upsertUserGoals(insertGoals: InsertUserGoals): Promise<UserGoals> {
    const userId = insertGoals.userId || "default";
    const existing = this.userGoals.get(userId);
    
    const goals: UserGoals = existing 
      ? { ...existing, ...insertGoals }
      : { 
          ...insertGoals, 
          id: randomUUID(), 
          userId,
          targetCalories: insertGoals.targetCalories ?? 2000,
          targetProtein: insertGoals.targetProtein ?? 150,
          targetCarbs: insertGoals.targetCarbs ?? 250,
          targetFat: insertGoals.targetFat ?? 65,
          targetWater: insertGoals.targetWater ?? 8
        };
    
    this.userGoals.set(userId, goals);
    return goals;
  }

  async getWaterTracking(date: string, userId = "default"): Promise<WaterTracking | undefined> {
    return Array.from(this.waterTracking.values())
      .find(w => w.date === date && w.userId === userId);
  }

  async upsertWaterTracking(insertTracking: InsertWaterTracking): Promise<WaterTracking> {
    const userId = insertTracking.userId || "default";
    const existing = Array.from(this.waterTracking.values())
      .find(w => w.date === insertTracking.date && w.userId === userId);
    
    const tracking: WaterTracking = existing
      ? { ...existing, ...insertTracking }
      : { 
          ...insertTracking, 
          id: randomUUID(), 
          userId,
          glassesConsumed: insertTracking.glassesConsumed ?? 0
        };
    
    this.waterTracking.set(tracking.id, tracking);
    return tracking;
  }

  async getMealTemplates(userId = "default"): Promise<MealTemplate[]> {
    return Array.from(this.mealTemplates.values())
      .filter(template => template.userId === userId);
  }

  async createMealTemplate(insertTemplate: InsertMealTemplate): Promise<MealTemplate> {
    const id = randomUUID();
    const template: MealTemplate = { 
      ...insertTemplate, 
      id,
      userId: insertTemplate.userId ?? "default",
      description: insertTemplate.description ?? null
    };
    this.mealTemplates.set(id, template);
    return template;
  }

  async getDailyNutrition(date: string, userId = "default"): Promise<DailyNutrition> {
    const mealPlan = await this.getMealPlan(date, userId);
    if (!mealPlan) {
      return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 };
    }

    return mealPlan.items.reduce((total, item) => {
      const food = item.food;
      const quantity = item.quantity;
      
      return {
        calories: total.calories + (food.caloriesPerUnit * quantity),
        protein: total.protein + (food.proteinPerUnit * quantity),
        carbs: total.carbs + (food.carbsPerUnit * quantity),
        fat: total.fat + (food.fatPerUnit * quantity),
        fiber: total.fiber + ((food.fiberPerUnit || 0) * quantity),
        sugar: total.sugar + ((food.sugarPerUnit || 0) * quantity),
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 });
  }

  async getWeeklyNutrition(startDate: string, userId = "default"): Promise<{ date: string; nutrition: DailyNutrition }[]> {
    const results = [];
    const start = new Date(startDate);
    
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];
      
      const nutrition = await this.getDailyNutrition(dateStr, userId);
      results.push({ date: dateStr, nutrition });
    }
    
    return results;
  }

  async getMealTypeNutrition(date: string, userId = "default"): Promise<MealTypeNutrition[]> {
    const mealPlan = await this.getMealPlan(date, userId);
    if (!mealPlan) {
      return ['breakfast', 'lunch', 'dinner', 'snacks'].map(mealType => ({
        mealType,
        nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 },
        items: []
      }));
    }

    const mealTypes = ['breakfast', 'lunch', 'dinner', 'snacks'];
    return mealTypes.map(mealType => {
      const items = mealPlan.items.filter(item => item.mealType === mealType);
      const nutrition = items.reduce((total, item) => {
        const food = item.food;
        const quantity = item.quantity;
        
        return {
          calories: total.calories + (food.caloriesPerUnit * quantity),
          protein: total.protein + (food.proteinPerUnit * quantity),
          carbs: total.carbs + (food.carbsPerUnit * quantity),
          fat: total.fat + (food.fatPerUnit * quantity),
          fiber: total.fiber + ((food.fiberPerUnit || 0) * quantity),
          sugar: total.sugar + ((food.sugarPerUnit || 0) * quantity),
        };
      }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0 });

      return { mealType, nutrition, items };
    });
  }
}

export const storage = new MemStorage();
