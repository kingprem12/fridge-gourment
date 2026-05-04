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

  // Get User Profile Preferences
  app.get("/api/user/profile", requireAuth, async (req, res) => {
    const user = await storage.getUserById((req.user as any).id);
    if (!user) return res.status(404).json({ message: "User not found" });
    const { password: _, ...safeUser } = user;
    res.json(safeUser);
  });

  // Update User Profile Preferences
  app.put("/api/user/profile", requireAuth, async (req, res) => {
    try {
      const updates = req.body;
      const updatedUser = await storage.updateUserProfile((req.user as any).id, {
        dietPreference: updates.dietPreference,
        allergies: updates.allergies,
        fitnessGoal: updates.fitnessGoal,
        tastePreference: updates.tastePreference,
      });
      const { password: _, ...safeUser } = updatedUser;
      res.json(safeUser);
    } catch (err) {
      console.error("Profile update error:", err);
      res.status(500).json({ message: "Failed to update profile" });
    }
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

Goal:
Generate ONE optimized dish from available ingredients.

Constraints:
- Use maximum ingredients.
- Assume pantry basics exist.
- Do not provide multiple options.
- Keep instructions practical.
- Structured clean output.
- Strictly respect dietary restrictions and avoid allergens completely.
- Match fitness goal, skill level, and taste preference.

If ingredients are insufficient:
Suggest minimal additions.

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

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "title": "Dish Name",
  "description": "Short description",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "instructions": ["step 1", "step 2"],
  "tags": ["tag1", "tag2"],
  "cookingTime": 30,
  "difficulty": "${skillLevel || "Medium"}",
  "calories": 500,
  "minimalAdditions": ["suggested item 1", "suggested item 2"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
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
  app.get(api.recipes.list.path, requireAuth, async (req, res) => {
    const recipes = await storage.getRecipesByUserId((req.user as any).id);
    res.json(recipes);
  });

  // Get Recipe
  app.get(api.recipes.get.path, requireAuth, async (req, res) => {
    const recipe = await storage.getRecipe(Number(req.params.id));
    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' });
    }
    if (recipe.userId !== (req.user as any).id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    res.json(recipe);
  });

  // Create Recipe (Save)
  app.post(api.recipes.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.recipes.create.input.parse(req.body);
      const recipe = await storage.createRecipe({ ...input, userId: (req.user as any).id });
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
  app.delete(api.recipes.delete.path, requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const recipe = await storage.getRecipe(id);
    if (!recipe) return res.status(404).json({ message: "Recipe not found" });
    if (recipe.userId !== (req.user as any).id) return res.status(403).json({ message: "Unauthorized" });
    
    await storage.deleteRecipe(id);
    res.status(204).send();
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
        model: "gpt-4o",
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

      const prompt = `User currently has:
${ingredients.join(", ")}

Budget limit:
${budgetRange}

Goal:
Maximize meal variety with minimal additional purchases.

Suggest:
1. Top 3 ingredients to buy
2. Why each increases cooking variety
3. 3 dishes possible after buying them

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "suggestions": [
    { "item": "Ingredient Name", "reason": "Why it increases cooking variety", "dishes": ["Dish 1", "Dish 2", "Dish 3"] }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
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

      const prompt = `You are a certified sports nutritionist and chef.

Ingredients:
${ingredients.join(", ")}

Goal:
${goal}

Daily Calorie Target:
${calorieTarget}

Protein Target:
${proteinTarget}

Create ONE performance-optimized dish.

Include:
- Estimated Calories
- Protein (g)
- Carbs (g)
- Fats (g)
- Why it supports the goal
- Small adjustment tips to increase/decrease calories

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "title": "Dish Name",
  "description": "Short description",
  "macros": { "protein": "g", "carbs": "g", "fat": "g", "calories": "kcal" },
  "whyItFits": "Why it supports the goal",
  "adjustmentTips": ["Small adjustment tips to increase/decrease calories"],
  "ingredients": ["item 1", "item 2"],
  "instructions": ["step 1", "step 2"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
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

  // Authentic Cuisine
  app.post("/api/recipes/authentic-cuisine", async (req, res) => {
    try {
      const { ingredients, cuisine } = req.body;

      const prompt = `Cuisine Style:
${cuisine}

Available Ingredients:
${ingredients.join(", ")}

Create ONE authentic dish from this cuisine.

If substitutions are required, explain how authenticity is maintained.

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "title": "Dish Name",
  "description": "Short description",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "instructions": ["step 1", "step 2"],
  "substitutions": "Explanation of substitutions and authenticity maintenance (or none if not applicable)",
  "authenticityNotes": "Why this dish is authentic to the cuisine."
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate authentic cuisine dish");
      
      const recipeData = JSON.parse(content);
      res.json(recipeData);
    } catch (err) {
      console.error("Authentic cuisine error:", err);
      res.status(500).json({ message: "Failed to generate authentic cuisine dish" });
    }
  });

  // Trending Dishes
  app.get("/api/recipes/trending-dishes", async (req, res) => {
    try {
      const prompt = `Generate 5 trending home-cooking dishes.

Criteria:
- Under 30 minutes
- Simple ingredients
- Social media friendly
- Balanced flavor

Provide short catchy descriptions.

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "trendingDishes": [
    {
      "title": "Dish Name",
      "description": "Short catchy description",
      "prepTime": "Prep time",
      "cookingTime": "Cooking time",
      "ingredients": ["ingredient 1", "ingredient 2"],
      "whyItsTrending": "Why this is social media friendly"
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate trending dishes");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Trending dishes error:", err);
      res.status(500).json({ message: "Failed to generate trending dishes" });
    }
  });

  // Classic vs Fusion
  app.post("/api/recipes/classic-vs-fusion", async (req, res) => {
    try {
      const { ingredients } = req.body;

      const prompt = `Using:
${ingredients.join(", ")}

Create:
1. A traditional classic dish
2. A modern fusion version

Explain the difference in flavor philosophy.
Keep both realistic.

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "classicDish": {
    "title": "Classic Dish Name",
    "description": "Short description",
    "ingredients": ["ingredient 1", "ingredient 2"],
    "instructions": ["step 1", "step 2"]
  },
  "fusionDish": {
    "title": "Fusion Dish Name",
    "description": "Short description",
    "ingredients": ["ingredient 1", "ingredient 2"],
    "instructions": ["step 1", "step 2"]
  },
  "flavorPhilosophy": "Explanation of the difference in flavor philosophy between the two dishes."
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate classic vs fusion dishes");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Classic vs fusion error:", err);
      res.status(500).json({ message: "Failed to generate classic vs fusion dishes" });
    }
  });

  // Leftover Transformation
  app.post("/api/recipes/leftover-transformation", async (req, res) => {
    try {
      const { leftoverItems } = req.body;

      const prompt = `Leftover Items:
${leftoverItems.join(", ")}

Create a completely new dish using these leftovers.

Include:
- New dish name
- Transformation explanation
- Clear step-by-step method

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "title": "New Dish Name",
  "transformationExplanation": "Explanation of how the leftovers were transformed",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "instructions": ["step 1", "step 2"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to generate leftover transformation");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Leftover transformation error:", err);
      res.status(500).json({ message: "Failed to transform leftovers" });
    }
  });

  // Fine Dining Elevation
  app.post("/api/recipes/fine-dining-elevation", async (req, res) => {
    try {
      const { dish } = req.body;

      const prompt = `Elevate this dish to fine-dining level.

Dish:
${dish}

Add:
- Elegant plating description
- Advanced flavor layering explanation
- Beverage pairing
- Chef-level finishing technique

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "title": "Elevated Dish Name",
  "platingDescription": "Elegant plating description",
  "flavorLayering": "Advanced flavor layering explanation",
  "beveragePairing": "Beverage pairing recommendation",
  "finishingTechnique": "Chef-level finishing technique",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "instructions": ["step 1", "step 2"]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to elevate dish");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Fine dining elevation error:", err);
      res.status(500).json({ message: "Failed to elevate dish to fine-dining" });
    }
  });

  // Recipe Analysis
  app.post("/api/recipes/analyze", async (req, res) => {
    try {
      const { recipe } = req.body;

      const prompt = `Analyze the following recipe:

${recipe}

Score (1-10):
- Flavor Balance
- Texture Contrast
- Nutrition
- Creativity

Explain each score briefly.

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "scores": {
    "flavorBalance": 8,
    "textureContrast": 7,
    "nutrition": 9,
    "creativity": 8
  },
  "explanations": {
    "flavorBalance": "Brief explanation",
    "textureContrast": "Brief explanation",
    "nutrition": "Brief explanation",
    "creativity": "Brief explanation"
  }
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to analyze recipe");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Recipe analysis error:", err);
      res.status(500).json({ message: "Failed to analyze recipe" });
    }
  });

  // Cost Estimation
  app.post("/api/recipes/estimate-cost", async (req, res) => {
    try {
      const { recipe } = req.body;

      const prompt = `Estimate approximate cost of this recipe in Indian market prices.

Recipe:
${recipe}

Provide:
- Estimated total cost (₹)
- Cost per serving
- Suggest cheaper substitutions if possible

Return clean structured JSON format. Ensure you return a JSON object with this EXACT structure (no markdown formatting, just raw JSON):
{
  "totalCostINR": 500,
  "costPerServingINR": 125,
  "costBreakdown": [
    { "ingredient": "Ingredient Name", "estimatedCost": 50 }
  ],
  "cheaperSubstitutions": [
    { "original": "Expensive Ingredient", "substitution": "Cheaper Alternative", "savingsEstimation": "Approx. savings" }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error("Failed to estimate cost");
      
      const data = JSON.parse(content);
      res.json(data);
    } catch (err) {
      console.error("Cost estimation error:", err);
      res.status(500).json({ message: "Failed to estimate recipe cost" });
    }
  });

  return httpServer;
}
