import { storage } from "./storage";

export async function seedDatabase() {
  const existingRecipes = await storage.getRecipes();
  if (existingRecipes.length === 0) {
    await storage.createRecipe({
      title: "Classic Diner Burger",
      description: "Juicy beef patty with melted cheddar, lettuce, tomato, and special sauce on a toasted brioche bun.",
      ingredients: ["Ground beef", "Cheddar cheese", "Lettuce", "Tomato", "Brioche bun", "Mayonnaise", "Ketchup", "Relish"],
      instructions: ["Form beef into patties.", "Grill patties to desired doneness.", "Toast buns.", "Assemble burger with toppings."],
      tags: ["Burger", "American", "Dinner"],
      cookingTime: 20,
      difficulty: "Medium",
      calories: 850,
      isFavorite: true,
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80"
    });
    
    await storage.createRecipe({
      title: "Mom's Apple Pie",
      description: "Flaky crust filled with cinnamon-spiced apples, served warm with a scoop of vanilla ice cream.",
      ingredients: ["Flour", "Butter", "Apples", "Sugar", "Cinnamon", "Nutmeg", "Egg"],
      instructions: ["Prepare pie crust.", "Slice apples and mix with spices.", "Fill crust with apple mixture.", "Bake at 375°F for 45 minutes."],
      tags: ["Dessert", "American", "Classic"],
      cookingTime: 60,
      difficulty: "Hard",
      calories: 450,
      isFavorite: false,
      imageUrl: "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=800&q=80"
    });

    console.log("Database seeded with classic recipes!");
  }
}
