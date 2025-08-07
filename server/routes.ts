import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertFoodSchema,
  insertMealPlanSchema,
  insertMealItemSchema,
  insertUserGoalsSchema,
  insertWaterTrackingSchema,
  insertMealTemplateSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Foods routes
  app.get("/api/foods", async (req, res) => {
    try {
      const foods = await storage.getFoods();
      res.json(foods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch foods", error: error.message });
    }
  });

  app.get("/api/foods/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      const foods = await storage.searchFoods(query);
      res.json(foods);
    } catch (error) {
      res.status(500).json({ message: "Failed to search foods", error: error.message });
    }
  });

  app.post("/api/foods", async (req, res) => {
    try {
      const validatedFood = insertFoodSchema.parse(req.body);
      const food = await storage.createFood(validatedFood);
      res.status(201).json(food);
    } catch (error) {
      res.status(400).json({ message: "Invalid food data", error: error.message });
    }
  });

  // Meal plans routes
  app.get("/api/meal-plans/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const userId = req.query.userId as string || "default";
      const mealPlan = await storage.getMealPlan(date, userId);
      
      if (!mealPlan) {
        return res.status(404).json({ message: "Meal plan not found" });
      }
      
      res.json(mealPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meal plan", error: error.message });
    }
  });

  app.post("/api/meal-plans", async (req, res) => {
    try {
      const validatedMealPlan = insertMealPlanSchema.parse(req.body);
      const mealPlan = await storage.createMealPlan(validatedMealPlan);
      res.status(201).json(mealPlan);
    } catch (error) {
      res.status(400).json({ message: "Invalid meal plan data", error: error.message });
    }
  });

  app.delete("/api/meal-plans/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteMealPlan(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Meal plan not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete meal plan", error: error.message });
    }
  });

  // Meal items routes
  app.post("/api/meal-items", async (req, res) => {
    try {
      const validatedMealItem = insertMealItemSchema.parse(req.body);
      const mealItem = await storage.addMealItem(validatedMealItem);
      res.status(201).json(mealItem);
    } catch (error) {
      res.status(400).json({ message: "Invalid meal item data", error: error.message });
    }
  });

  app.patch("/api/meal-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const mealItem = await storage.updateMealItem(id, updates);
      
      if (!mealItem) {
        return res.status(404).json({ message: "Meal item not found" });
      }
      
      res.json(mealItem);
    } catch (error) {
      res.status(500).json({ message: "Failed to update meal item", error: error.message });
    }
  });

  app.delete("/api/meal-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteMealItem(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Meal item not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete meal item", error: error.message });
    }
  });

  // User goals routes
  app.get("/api/goals", async (req, res) => {
    try {
      const userId = req.query.userId as string || "default";
      const goals = await storage.getUserGoals(userId);
      
      if (!goals) {
        return res.status(404).json({ message: "User goals not found" });
      }
      
      res.json(goals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user goals", error: error.message });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const validatedGoals = insertUserGoalsSchema.parse(req.body);
      const goals = await storage.upsertUserGoals(validatedGoals);
      res.json(goals);
    } catch (error) {
      res.status(400).json({ message: "Invalid goals data", error: error.message });
    }
  });

  // Water tracking routes
  app.get("/api/water/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const userId = req.query.userId as string || "default";
      const waterTracking = await storage.getWaterTracking(date, userId);
      
      if (!waterTracking) {
        return res.json({ date, userId, glassesConsumed: 0 });
      }
      
      res.json(waterTracking);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch water tracking", error: error.message });
    }
  });

  app.post("/api/water", async (req, res) => {
    try {
      const validatedTracking = insertWaterTrackingSchema.parse(req.body);
      const tracking = await storage.upsertWaterTracking(validatedTracking);
      res.json(tracking);
    } catch (error) {
      res.status(400).json({ message: "Invalid water tracking data", error: error.message });
    }
  });

  // Templates routes
  app.get("/api/templates", async (req, res) => {
    try {
      const userId = req.query.userId as string || "default";
      const templates = await storage.getMealTemplates(userId);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch templates", error: error.message });
    }
  });

  app.post("/api/templates", async (req, res) => {
    try {
      const validatedTemplate = insertMealTemplateSchema.parse(req.body);
      const template = await storage.createMealTemplate(validatedTemplate);
      res.status(201).json(template);
    } catch (error) {
      res.status(400).json({ message: "Invalid template data", error: error.message });
    }
  });

  // Nutrition analytics routes
  app.get("/api/nutrition/daily/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const userId = req.query.userId as string || "default";
      const nutrition = await storage.getDailyNutrition(date, userId);
      res.json(nutrition);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily nutrition", error: error.message });
    }
  });

  app.get("/api/nutrition/weekly/:startDate", async (req, res) => {
    try {
      const { startDate } = req.params;
      const userId = req.query.userId as string || "default";
      const nutrition = await storage.getWeeklyNutrition(startDate, userId);
      res.json(nutrition);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch weekly nutrition", error: error.message });
    }
  });

  app.get("/api/nutrition/meals/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const userId = req.query.userId as string || "default";
      const nutrition = await storage.getMealTypeNutrition(date, userId);
      res.json(nutrition);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meal nutrition", error: error.message });
    }
  });

  // Create or get meal plan for date
  app.post("/api/meal-plans/ensure", async (req, res) => {
    try {
      const { date, userId = "default" } = req.body;
      
      let mealPlan = await storage.getMealPlan(date, userId);
      if (!mealPlan) {
        const newPlan = await storage.createMealPlan({ date, userId });
        mealPlan = { ...newPlan, items: [] };
      }
      
      res.json(mealPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to ensure meal plan", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
