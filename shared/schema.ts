import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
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
