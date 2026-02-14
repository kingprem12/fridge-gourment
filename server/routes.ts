import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./lib/openai";
import { seedDatabase } from "./seed";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database on startup
  await seedDatabase();

  // Generate Recipe
  app.post(api.recipes.generate.path, async (req, res) => {
    try {
      const { 
        ingredients, 
        mealType, 
        dietaryRestrictions,
        dietType,
        allergies,
        fitnessGoal,
        skillLevel,
        tastePreference
      } = api.recipes.generate.input.parse(req.body);

      const prompt = `You are Fridge Gourmet AI.

User Profile:
- Diet: ${dietType || "None specific"}
- Allergies: ${allergies?.join(", ") || "None"}
- Fitness Goal: ${fitnessGoal || "None specific"}
- Skill Level: ${skillLevel || "Intermediate"}
- Taste Preference: ${tastePreference || "Balanced"}
${dietaryRestrictions ? `- Other Restrictions: ${dietaryRestrictions.join(", ")}` : ""}

Available Ingredients:
${ingredients.join(", ")}
${mealType ? `\nMeal Type: ${mealType}` : ""}

Create ONE optimized dish that:
- Respects dietary restrictions
- Avoids allergens
- Matches fitness goal
- Adjusts complexity based on skill level
- Aligns with taste preference

Return a JSON object with this structure:
{
  "title": "Recipe Title",
  "description": "A brief appetizing description explaining how it fits the user profile",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "instructions": ["step 1", "step 2"],
  "tags": ["tag1", "tag2"],
  "cookingTime": 30, // integer minutes
  "difficulty": "${skillLevel || "Medium"}", // Easy, Medium, or Hard
  "calories": 500 // integer estimate
}
Do not include markdown formatting, just raw JSON.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Failed to generate recipe");
      }

      const recipeData = JSON.parse(content);
      // Ensure the generated data matches the schema
      // We can't strictly validate against insertSchema because it expects exact types, 
      // but we send back what matches.
      
      res.json(recipeData);
    } catch (err) {
      console.error("Generation error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to generate recipe" });
    }
  });

  // List Recipes
  app.get(api.recipes.list.path, async (req, res) => {
    const recipes = await storage.getRecipes();
    res.json(recipes);
  });

  // Get Recipe
  app.get(api.recipes.get.path, async (req, res) => {
    const recipe = await storage.getRecipe(Number(req.params.id));
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    res.json(recipe);
  });

  // Create Recipe (Save)
  app.post(api.recipes.create.path, async (req, res) => {
    try {
      const input = api.recipes.create.input.parse(req.body);
      const recipe = await storage.createRecipe(input);
      res.status(201).json(recipe);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Delete Recipe
  app.delete(api.recipes.delete.path, async (req, res) => {
    await storage.deleteRecipe(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
