import { useRecipes, useDeleteRecipe } from "@/hooks/use-recipes";
import { RecipeCard } from "@/components/RecipeCard";
import { Loader2, UtensilsCrossed } from "lucide-react";
import { motion } from "framer-motion";

export default function Menu() {
  const { data: recipes, isLoading } = useRecipes();
  const deleteRecipe = useDeleteRecipe();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="font-display text-xl text-primary animate-pulse">Loading Menu...</p>
      </div>
    );
  }

  if (!recipes || recipes.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-2xl">
        <div className="mb-8 flex justify-center">
          <div className="bg-muted p-8 rounded-full">
            <UtensilsCrossed className="w-16 h-16 text-muted-foreground" />
          </div>
        </div>
        <h2 className="text-3xl font-display font-bold text-primary mb-4">The Menu is Empty</h2>
        <p className="text-muted-foreground font-serif text-lg leading-relaxed">
          You haven't saved any recipes yet. Head over to the Generator to create your first delicious dish!
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-display font-bold text-primary mb-3">Your Menu</h2>
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-12 bg-primary/30" />
          <p className="text-muted-foreground font-serif italic text-lg">Saved Favorites</p>
          <span className="h-px w-12 bg-primary/30" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {recipes.map((recipe, index) => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <RecipeCard 
              recipe={recipe} 
              onDelete={() => deleteRecipe.mutate(recipe.id)}
              variant="menu"
            />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
