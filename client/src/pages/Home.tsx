import { useState } from "react";
import { useGenerateRecipe, useSaveRecipe } from "@/hooks/use-recipes";
import { useAuth } from "@/hooks/use-auth";
import { RecipeCard } from "@/components/RecipeCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Plus, X, UtensilsCrossed, ChefHat, Trophy, Target, Zap } from "lucide-react";
import { type InsertRecipe } from "@shared/routes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { user } = useAuth();
  
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [mealType, setMealType] = useState<string>("dinner");
  const [dietType, setDietType] = useState<string>(user?.dietPreference || "");
  const [fitnessGoal, setFitnessGoal] = useState<string>(user?.fitnessGoal || "");
  const [skillLevel, setSkillLevel] = useState<string>("Intermediate");
  const [tastePreference, setTastePreference] = useState<string>(user?.tastePreference || "");
  const [allergiesInput, setAllergiesInput] = useState<string>((user?.allergies || []).join(", "));
  const [mode, setMode] = useState<"standard" | "sports">("standard");
  const [sportsGoal, setSportsGoal] = useState(user?.fitnessGoal || "");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [sportsRecipe, setSportsRecipe] = useState<any | null>(null);
  const { toast } = useToast();
  
  const generate = useGenerateRecipe();
  const save = useSaveRecipe();
  const [generatedRecipe, setGeneratedRecipe] = useState<InsertRecipe | null>(null);

  const handleAddIngredient = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim()) {
      setIngredients([...ingredients, inputValue.trim()]);
      setInputValue("");
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleGenerate = () => {
    if (ingredients.length === 0) return;
    
    if (mode === "sports") {
      setSportsRecipe(null);
      handleSportsGenerate();
      return;
    }

    setGeneratedRecipe(null);
    const allergies = allergiesInput
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    generate.mutate(
      { 
        ingredients, 
        mealType: mealType as any,
        dietType: dietType || undefined,
        fitnessGoal: fitnessGoal || undefined,
        skillLevel: skillLevel || undefined,
        tastePreference: tastePreference || undefined,
        allergies: allergies.length > 0 ? allergies : undefined,
      },
      {
        onSuccess: (data) => {
          setGeneratedRecipe(data);
        }
      }
    );
  };

  const handleSportsGenerate = async () => {
    try {
      const res = await apiRequest("POST", "/api/recipes/sports-nutrition", {
        ingredients,
        goal: sportsGoal,
        calorieTarget: calories,
        proteinTarget: protein
      });
      const data = await res.json();
      setSportsRecipe(data);
      toast({ title: "Elite Fuel Ready!", description: data.title });
    } catch (err) {
      toast({ title: "Kitchen Error", description: "Failed to generate sports nutrition dish", variant: "destructive" });
    }
  };

  const handleSave = () => {
    if (!generatedRecipe) return;
    save.mutate(generatedRecipe, {
      onSuccess: () => {
        setGeneratedRecipe(null);
        setIngredients([]);
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* Left Column: Order Pad */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-lg shadow-xl border-t-8 border-primary p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(0deg,transparent_23px,#000_24px)] bg-[length:100%_24px]" />
            
            <div className="relative z-10">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-display font-medium text-stone-900 mb-2">Ingredients Pad</h2>
                <p className="text-stone-500 font-light tracking-wide">What's in your fridge?</p>
              </div>

              <Tabs defaultValue="standard" onValueChange={(v) => setMode(v as any)}>
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-primary/10">
                  <TabsTrigger value="standard" className="data-[state=active]:bg-primary data-[state=active]:text-white">Diner Menu</TabsTrigger>
                  <TabsTrigger value="sports" className="data-[state=active]:bg-primary data-[state=active]:text-white">Sports Mode</TabsTrigger>
                </TabsList>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="ingredient" className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Add Ingredient</Label>
                    <form onSubmit={handleAddIngredient} className="flex gap-2">
                      <Input
                        id="ingredient"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="e.g. Chicken breast, Rice..."
                        className="font-serif text-lg bg-background border-2 focus-visible:ring-primary/20"
                      />
                      <Button type="submit" size="icon" className="bg-primary shrink-0 hover:bg-primary/90">
                        <Plus className="w-5 h-5" />
                      </Button>
                    </form>
                  </div>

                  {ingredients.length > 0 && (
                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Current Items</Label>
                      <div className="flex flex-wrap gap-2 min-h-[100px] p-4 bg-muted/30 rounded-lg border-2 border-dashed border-muted">
                        {ingredients.map((ing, i) => (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            key={i}
                            className="inline-flex items-center gap-1 pl-3 pr-1 py-1 rounded-full bg-white border border-primary/20 text-primary font-medium text-sm shadow-sm group"
                          >
                            {ing}
                            <button
                              onClick={() => removeIngredient(i)}
                              className="p-1 hover:bg-destructive hover:text-white rounded-full transition-colors ml-1"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  )}

                  <TabsContent value="standard" className="space-y-6 mt-0">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Meal Type</Label>
                        <Select value={mealType} onValueChange={setMealType}>
                          <SelectTrigger className="font-serif text-lg bg-background border-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="breakfast">Breakfast</SelectItem>
                            <SelectItem value="lunch">Lunch</SelectItem>
                            <SelectItem value="dinner">Dinner</SelectItem>
                            <SelectItem value="snack">Snack</SelectItem>
                            <SelectItem value="dessert">Dessert</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Skill Level</Label>
                        <Select value={skillLevel} onValueChange={setSkillLevel}>
                          <SelectTrigger className="font-serif text-lg bg-background border-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Beginner">Beginner</SelectItem>
                            <SelectItem value="Intermediate">Intermediate</SelectItem>
                            <SelectItem value="Advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Diet Preference</Label>
                      <Select value={dietType} onValueChange={setDietType}>
                        <SelectTrigger className="font-serif text-lg bg-background border-2">
                          <SelectValue placeholder="Any Diet" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Any">Any Diet</SelectItem>
                          <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                          <SelectItem value="Vegan">Vegan</SelectItem>
                          <SelectItem value="Keto">Keto</SelectItem>
                          <SelectItem value="Paleo">Paleo</SelectItem>
                          <SelectItem value="Gluten-Free">Gluten-Free</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Fitness Goal</Label>
                      <Select value={fitnessGoal} onValueChange={setFitnessGoal}>
                        <SelectTrigger className="font-serif text-lg bg-background border-2">
                          <SelectValue placeholder="No Specific Goal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="None">No Specific Goal</SelectItem>
                          <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                          <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                          <SelectItem value="Maintenance">Maintenance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </TabsContent>

                  <TabsContent value="sports" className="space-y-4 mt-0 p-4 border-2 border-primary/10 rounded-lg bg-muted/10">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase text-primary flex items-center gap-1">
                        <Target className="w-3 h-3" /> Performance Goal
                      </Label>
                      <Input 
                        placeholder="e.g. Muscle Gain, Endurance..." 
                        value={sportsGoal}
                        onChange={(e) => setSportsGoal(e.target.value)}
                        className="font-serif bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-primary flex items-center gap-1">
                          <Zap className="w-2 h-2" /> Calories
                        </Label>
                        <Input 
                          placeholder="2500" 
                          value={calories}
                          onChange={(e) => setCalories(e.target.value)}
                          className="font-serif bg-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold uppercase text-primary flex items-center gap-1">
                          <Trophy className="w-2 h-2" /> Protein (g)
                        </Label>
                        <Input 
                          placeholder="180" 
                          value={protein}
                          onChange={(e) => setProtein(e.target.value)}
                          className="font-serif bg-white"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <Button
                    onClick={handleGenerate}
                    disabled={ingredients.length === 0 || generate.isPending}
                    className="w-full h-14 text-lg font-bold uppercase tracking-widest bg-secondary hover:bg-secondary/90 text-white shadow-lg shadow-secondary/25 hover:shadow-xl transition-all hover:-translate-y-1"
                  >
                    {generate.isPending ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="animate-spin" /> Cooking...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-accent" /> 
                        {mode === "standard" ? "Cook Something Up" : "Fuel My Body"}
                      </span>
                    )}
                  </Button>
                </div>
              </Tabs>
            </div>
          </div>
        </div>

        {/* Right Column: Result */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {mode === "sports" && sportsRecipe ? (
              <motion.div
                key="sports-result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white border-4 border-accent p-8 rounded-xl shadow-xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 bg-accent text-accent-foreground px-6 py-2 font-display text-xl rounded-bl-xl uppercase tracking-widest">
                  Elite Fuel
                </div>
                <div className="space-y-6">
                  <div>
                    <h2 className="text-4xl font-display text-primary mb-2">{sportsRecipe.title}</h2>
                    <p className="text-lg font-serif italic text-muted-foreground">{sportsRecipe.description}</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(sportsRecipe.macros).map(([key, value]) => (
                      <div key={key} className="bg-primary/5 p-4 rounded-lg border border-primary/10 text-center">
                        <div className="text-[10px] uppercase font-bold text-primary opacity-60 mb-1">{key}</div>
                        <div className="text-2xl font-display text-primary">{value as string}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-xl font-display text-primary border-b-2 border-primary/10 pb-2">Nutritional Strategy</h3>
                      <p className="text-sm leading-relaxed font-serif italic bg-accent/5 p-4 rounded-lg border border-accent/20">
                        {sportsRecipe.whyItFits}
                      </p>
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase text-primary">Pro Adjustment Tips</h4>
                        <ul className="space-y-1">
                          {sportsRecipe.adjustmentTips.map((tip: string, i: number) => (
                            <li key={i} className="text-xs flex items-center gap-2 text-muted-foreground">
                              <div className="w-1.5 h-1.5 rounded-full bg-accent" /> {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-xl font-display text-primary border-b-2 border-primary/10 pb-2">Preparation</h3>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-[10px] font-bold uppercase text-primary mb-2">Ingredients</h4>
                          <div className="flex flex-wrap gap-2">
                            {sportsRecipe.ingredients.map((ing: string, i: number) => (
                              <span key={i} className="text-xs bg-white border border-primary/10 px-2 py-1 rounded shadow-sm">
                                {ing}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold uppercase text-primary mb-2">Instructions</h4>
                          <ol className="space-y-2">
                            {sportsRecipe.instructions.map((step: string, i: number) => (
                              <li key={i} className="text-sm flex gap-3">
                                <span className="font-display text-primary opacity-40">{i+1}.</span>
                                <span className="text-muted-foreground leading-snug">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : generatedRecipe ? (
              <RecipeCard 
                key="result"
                recipe={generatedRecipe} 
                variant="preview"
                onSave={handleSave}
                isSaving={save.isPending}
              />
            ) : generate.isPending ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8 border-4 border-dashed border-border rounded-xl bg-white/50"
              >
                <div className="relative">
                  <ChefHat className="w-24 h-24 text-primary animate-bounce" strokeWidth={1.5} />
                  <div className="absolute -top-2 -right-2">
                    <Sparkles className="w-8 h-8 text-accent animate-pulse" />
                  </div>
                </div>
                <h3 className="mt-6 text-2xl font-bold font-display text-primary">Chef is working on it...</h3>
                <p className="text-muted-foreground mt-2 font-serif italic max-w-xs">Creating a delicious recipe from your ingredients.</p>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8 border-4 border-dashed border-border rounded-xl bg-white/50"
              >
                <div className="w-24 h-24 rounded-full bg-border/50 flex items-center justify-center mb-6">
                  <UtensilsCrossed className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-bold font-display text-muted-foreground">Todays Special</h3>
                <p className="text-muted-foreground/80 mt-2 font-serif italic max-w-xs">
                  Enter your ingredients on the left to see what the chef recommends!
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
