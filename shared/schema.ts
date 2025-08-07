import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, json, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Foods table
export const foods = pgTable("foods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  caloriesPerUnit: real("calories_per_unit").notNull(),
  proteinPerUnit: real("protein_per_unit").notNull(),
  carbsPerUnit: real("carbs_per_unit").notNull(),
  fatPerUnit: real("fat_per_unit").notNull(),
  fiberPerUnit: real("fiber_per_unit").default(0),
  sugarPerUnit: real("sugar_per_unit").default(0),
  unit: text("unit").notNull(), // e.g., "1 medium", "100g", "1 cup"
  iconClass: text("icon_class").default("fas fa-utensils"),
  iconColor: text("icon_color").default("gray"),
});

// Meal plans table
export const mealPlans = pgTable("meal_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(), // YYYY-MM-DD format
  userId: text("user_id").notNull().default("default"),
});

// Meal items table
export const mealItems = pgTable("meal_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mealPlanId: text("meal_plan_id").notNull(),
  foodId: text("food_id").notNull(),
  mealType: text("meal_type").notNull(), // breakfast, lunch, dinner, snacks
  quantity: real("quantity").notNull().default(1),
  order: integer("order").notNull().default(0),
});

// User goals table
export const userGoals = pgTable("user_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().default("default"),
  targetCalories: integer("target_calories").notNull().default(2000),
  targetProtein: integer("target_protein").notNull().default(150),
  targetCarbs: integer("target_carbs").notNull().default(250),
  targetFat: integer("target_fat").notNull().default(65),
  targetWater: integer("target_water").notNull().default(8), // glasses
});

// Water tracking table
export const waterTracking = pgTable("water_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  userId: text("user_id").notNull().default("default"),
  glassesConsumed: integer("glasses_consumed").notNull().default(0),
});

// Meal templates table
export const mealTemplates = pgTable("meal_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  userId: text("user_id").notNull().default("default"),
  templateData: json("template_data").notNull(), // JSON structure of meals
});

// Insert schemas
export const insertFoodSchema = createInsertSchema(foods).omit({
  id: true,
});

export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({
  id: true,
});

export const insertMealItemSchema = createInsertSchema(mealItems).omit({
  id: true,
});

export const insertUserGoalsSchema = createInsertSchema(userGoals).omit({
  id: true,
});

export const insertWaterTrackingSchema = createInsertSchema(waterTracking).omit({
  id: true,
});

export const insertMealTemplateSchema = createInsertSchema(mealTemplates).omit({
  id: true,
});

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type Food = typeof foods.$inferSelect;
export type InsertFood = z.infer<typeof insertFoodSchema>;

export type MealPlan = typeof mealPlans.$inferSelect;
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;

export type MealItem = typeof mealItems.$inferSelect;
export type InsertMealItem = z.infer<typeof insertMealItemSchema>;

export type UserGoals = typeof userGoals.$inferSelect;
export type InsertUserGoals = z.infer<typeof insertUserGoalsSchema>;

export type WaterTracking = typeof waterTracking.$inferSelect;
export type InsertWaterTracking = z.infer<typeof insertWaterTrackingSchema>;

export type MealTemplate = typeof mealTemplates.$inferSelect;
export type InsertMealTemplate = z.infer<typeof insertMealTemplateSchema>;

// Additional types for API responses
export type MealPlanWithItems = MealPlan & {
  items: (MealItem & { food: Food })[];
};

export type DailyNutrition = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
};

export type MealTypeNutrition = {
  mealType: string;
  nutrition: DailyNutrition;
  items: (MealItem & { food: Food })[];
};
