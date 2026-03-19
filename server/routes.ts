import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./lib/openai";
import { seedDatabase } from "./seed";
import bcrypt from "bcrypt";
import passport from "passport";
import { insertUserSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed database on startup
  await seedDatabase();

  // Auth middleware helper
  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ message: "Unauthorized" });
  };

  // Register
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0].message });
      }
      const { username, email, password } = parsed.data;

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) return res.status(400).json({ message: "Username already taken" });

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) return res.status(400).json({ message: "Email already registered" });

      const hashed = await bcrypt.hash(password, 12);
      const user = await storage.createUser({ username, email, password: hashed });

      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed after registration" });
        const { password: _, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (err) {
      console.error("Register error:", err);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  // Login
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid credentials" });
      req.login(user, (loginErr) => {
        if (loginErr) return next(loginErr);
        const { password: _, ...safeUser } = user;
        res.json(safeUser);
      });
    })(req, res, next);
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ message: "Logged out" });
    });
  });

  // Get current user
  app.get("/api/auth/user", (req, res) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { password: _, ...safeUser } = req.user as any;
    res.json(safeUser);
  });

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

  // Generate 7-Day Meal Plan
  app.post("/api/meal-plans/generate", async (req, res) => {
    try {
      const { ingredients, fitnessGoal, budgetRange } = req.body;

      const prompt = `You are a smart meal planning AI.
      User ingredients: ${ingredients.join(", ")}
      User goal: ${fitnessGoal}
      Budget level: ${budgetRange}

      Generate a 7-day meal plan. Return a JSON array with 7 objects, one for each day.
      Each object must include:
      {
        "day": 1,
        "dishName": "Dish Name",
        "description": "Short description",
        "prepTime": "Prep time (e.g. 20 mins)",
        "calories": 500,
        "why": "Why it fits the goal"
      }
      Keep meals realistic and ingredient-efficient. Do not include markdown formatting.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate plan");
      
      const parsed = JSON.parse(content);
      res.json(parsed.plan || parsed.days || parsed);
    } catch (err) {
      console.error("Meal plan error:", err);
      res.status(500).json({ message: "Failed to generate meal plan" });
    }
  });

  // Suggest Grocery Items for Variety
  app.post("/api/meal-plans/suggest-grocery", async (req, res) => {
    try {
      const { ingredients, budgetRange, fitnessGoal } = req.body;

      const prompt = `You are a smart meal planning AI.
      User has: ${ingredients.join(", ")}
      Budget: ${budgetRange}
      Goal: ${fitnessGoal}

      Suggest:
      1. 3 must-buy ingredients to maximize variety with minimal cost.
      2. Why they increase variety.
      3. 3 dishes possible after buying them.

      Return JSON:
      {
        "suggestions": [
          { "item": "Ingredient Name", "reason": "Why it helps", "dishes": ["Dish 1", "Dish 2"] }
        ]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate suggestions");
      
      res.json(JSON.parse(content));
    } catch (err) {
      console.error("Grocery suggestion error:", err);
      res.status(500).json({ message: "Failed to generate grocery suggestions" });
    }
  });

  // Sports Nutritionist Mode
  app.post("/api/recipes/sports-nutrition", async (req, res) => {
    try {
      const { ingredients, goal, calorieTarget, proteinTarget } = req.body;

      const prompt = `You are a certified sports nutritionist.
      User has: ${ingredients.join(", ")}
      User Goal: ${goal}
      Calorie Target: ${calorieTarget}
      Protein Target: ${proteinTarget}

      Create ONE optimized high-performance dish.

      Return JSON:
      {
        "title": "Dish Name",
        "description": "Short description",
        "macros": { "protein": "g", "carbs": "g", "fat": "g", "calories": "kcal" },
        "whyItFits": "Reasoning based on goal",
        "adjustmentTips": ["Tip 1", "Tip 2"],
        "ingredients": ["item 1", "item 2"],
        "instructions": ["step 1", "step 2"]
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate nutrition plan");
      
      const nutritionData = JSON.parse(content);
      res.json(nutritionData);
    } catch (err) {
      console.error("Nutrition error:", err);
      res.status(500).json({ message: "Failed to generate nutrition plan" });
    }
  });

  return httpServer;
}
