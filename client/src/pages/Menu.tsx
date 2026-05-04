import { useRecipes, useDeleteRecipe } from "@/hooks/use-recipes";
import { RecipeCard } from "@/components/RecipeCard";
import { Loader2, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Menu() {
  const { data: recipes, isLoading } = useRecipes();
  const deleteRecipe = useDeleteRecipe();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-500" />
        <p className="font-display text-xl text-stone-600 animate-pulse">Loading Menu...</p>
      </div>
    );
  }

  if (!recipes || recipes.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-2xl">
        <div className="mb-8 flex justify-center">
          <div className="bg-stone-100 p-8 rounded-full">
            <BookOpen className="w-16 h-16 text-stone-400" />
          </div>
        </div>
        <h2 className="text-3xl font-display font-medium text-stone-900 mb-4">Your Menu is Empty</h2>
        <p className="text-stone-500 text-lg leading-relaxed mb-8">
          You haven't saved any recipes yet. Head over to the Generator to create your first delicious dish!
        </p>
        <Link href="/">
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-12 px-8 font-medium">
            Go to Generator
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-display font-medium text-stone-900 mb-3">My Menu</h2>
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-12 bg-stone-200" />
          <p className="text-stone-500 italic text-lg">Your Saved Masterpieces</p>
          <span className="h-px w-12 bg-stone-200" />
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
