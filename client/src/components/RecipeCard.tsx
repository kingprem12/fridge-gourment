import { motion } from "framer-motion";
import { Clock, Flame, ChefHat, Trash2, Heart } from "lucide-react";
import { type InsertRecipe, type Recipe } from "@shared/routes";
import { Button } from "@/components/ui/button";

interface RecipeCardProps {
  recipe: InsertRecipe | Recipe;
  onSave?: () => void;
  onDelete?: () => void;
  isSaving?: boolean;
  variant?: "preview" | "menu";
}

export function RecipeCard({ 
  recipe, 
  onSave, 
  onDelete, 
  isSaving,
  variant = "menu" 
}: RecipeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="paper-texture rounded-xl overflow-hidden border border-border/50 flex flex-col h-full relative group"
    >
      {/* Decorative top border */}
      <div className="h-2 bg-gradient-to-r from-primary via-primary/80 to-primary w-full" />

      {/* Header Section */}
      <div className="p-6 pb-4">
        <div className="flex justify-between items-start gap-4">
          <h3 className="text-2xl sm:text-3xl font-bold text-primary leading-tight font-display">
            {recipe.title}
          </h3>
          <div className="flex flex-col items-center justify-center bg-secondary text-secondary-foreground rounded-full h-12 w-12 sm:h-14 sm:w-14 shrink-0 shadow-md border-2 border-secondary-foreground/20">
            <span className="text-xs font-bold uppercase">Time</span>
            <span className="text-sm sm:text-base font-bold leading-none">{recipe.cookingTime}m</span>
          </div>
        </div>
        
        <p className="mt-3 text-muted-foreground italic font-serif leading-relaxed">
          {recipe.description}
        </p>

        {/* Stats Row */}
        <div className="flex gap-4 mt-4 text-sm font-medium text-foreground/80 border-y border-border py-2 border-dashed">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>{recipe.calories ? `${recipe.calories} kcal` : '--- kcal'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ChefHat className="w-4 h-4 text-primary" />
            <span className="capitalize">{recipe.difficulty}</span>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 px-6 py-2 space-y-6 overflow-y-auto max-h-[400px] scrollbar-thin">
        {/* Ingredients */}
        <div>
          <h4 className="font-bold text-lg uppercase tracking-wider text-secondary mb-3 flex items-center gap-2">
            <span className="w-8 h-[2px] bg-secondary" />
            Ingredients
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                <span className="text-primary mt-1.5">•</span>
                <span>{ing}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions */}
        <div>
          <h4 className="font-bold text-lg uppercase tracking-wider text-secondary mb-3 flex items-center gap-2">
            <span className="w-8 h-[2px] bg-secondary" />
            Preparation
          </h4>
          <ol className="space-y-3">
            {recipe.instructions.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-foreground/90 leading-relaxed">
                <span className="font-bold text-primary font-display text-lg tabular-nums">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 pt-4 mt-auto border-t border-border/50 bg-primary/5">
        <div className="flex justify-between items-center">
          <div className="flex gap-2 flex-wrap">
            {recipe.tags.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-xs px-2 py-1 rounded-full bg-background border border-border text-muted-foreground uppercase tracking-wider font-bold">
                {tag}
              </span>
            ))}
          </div>

          {variant === "preview" && onSave && (
            <Button 
              onClick={onSave}
              disabled={isSaving}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg hover:shadow-xl transition-all"
            >
              {isSaving ? "Saving..." : "Add to Menu"}
              <Heart className="w-4 h-4 ml-2 fill-current" />
            </Button>
          )}

          {variant === "menu" && onDelete && (
            <Button
              variant="destructive"
              size="icon"
              onClick={onDelete}
              className="rounded-full w-10 h-10 shadow-md hover:scale-105 transition-transform"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
