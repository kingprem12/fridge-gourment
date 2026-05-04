import { sql } from "drizzle-orm";
import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  dietPreference: text("diet_preference"),
  allergies: jsonb("allergies").$type<string[]>(),
  fitnessGoal: text("fitness_goal"),
  tastePreference: text("taste_preference"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const loginUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  ingredients: jsonb("ingredients").$type<string[]>().notNull(),
  instructions: jsonb("instructions").$type<string[]>().notNull(),
  tags: jsonb("tags").$type<string[]>().notNull(),
  cookingTime: integer("cooking_time").notNull(), // in minutes
  difficulty: text("difficulty").notNull(),
  calories: integer("calories"),
  isFavorite: boolean("is_favorite").default(false).notNull(),
  imageUrl: text("image_url"),
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({ id: true });

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;

export const mealPlans = pgTable("meal_plans", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  goal: text("goal").notNull(),
  budget: text("budget").notNull(),
  plan: jsonb("plan").notNull(), // Array of 7 days
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({ id: true, createdAt: true });

export type MealPlan = typeof mealPlans.$inferSelect;
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;

export const generateMealPlanSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  fitnessGoal: z.string(),
  budgetRange: z.string(),
});

export type GenerateMealPlanRequest = z.infer<typeof generateMealPlanSchema>;

export const generateRecipeSchema = z.object({
  ingredients: z.array(z.string()).min(1, "At least one ingredient is required"),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack", "dessert"]).optional(),
  dietaryRestrictions: z.array(z.string()).optional(),
  dietType: z.string().optional(),
  allergies: z.array(z.string()).optional(),
  fitnessGoal: z.string().optional(),
  skillLevel: z.string().optional(),
  tastePreference: z.string().optional(),
});

export type GenerateRecipeRequest = z.infer<typeof generateRecipeSchema>;

