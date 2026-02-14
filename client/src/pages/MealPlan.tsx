import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Plus, X, Calendar, Clock, Flame } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MealPlan() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("Maintenance");
  const [budgetRange, setBudgetRange] = useState("Moderate");
  const [plan, setPlan] = useState<any[] | null>(null);
  const [grocerySuggestions, setGrocerySuggestions] = useState<any[] | null>(null);
  const { toast } = useToast();

  const generate = useMutation({
    mutationFn: async (data: any) => {
      const [planRes, groceryRes] = await Promise.all([
        fetch("/api/meal-plans/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }),
        fetch("/api/meal-plans/suggest-grocery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })
      ]);

      if (!planRes.ok || !groceryRes.ok) throw new Error("Failed to generate complete plan");
      
      return {
        plan: await planRes.json(),
        suggestions: (await groceryRes.json()).suggestions
      };
    },
    onSuccess: (data) => {
      setPlan(data.plan);
      setGrocerySuggestions(data.suggestions);
      toast({ title: "Menu Ready!", description: "Your 7-day meal plan and grocery list have been served." });
    },
    onError: (error) => {
      toast({ title: "Kitchen Error", description: error.message, variant: "destructive" });
    }
  });

  const handleAddIngredient = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim()) {
      setIngredients([...ingredients, inputValue.trim()]);
      setInputValue("");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-lg shadow-xl border-t-8 border-primary p-6 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(0deg,transparent_23px,#000_24px)] bg-[length:100%_24px]" />
            <div className="relative z-10 space-y-6">
              <div className="text-center">
                <h2 className="text-3xl font-display font-bold text-primary mb-2">Weekly Special</h2>
                <p className="text-muted-foreground font-serif italic">Plan your week ahead</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-wider text-xs">Ingredients</Label>
                  <form onSubmit={handleAddIngredient} className="flex gap-2">
                    <Input
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Add item..."
                      className="font-serif border-2"
                    />
                    <Button type="submit" size="icon" className="bg-primary shrink-0">
                      <Plus className="w-5 h-5" />
                    </Button>
                  </form>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {ingredients.map((ing, i) => (
                      <span key={i} className="inline-flex items-center gap-1 pl-2 pr-1 py-1 rounded bg-muted text-xs font-medium">
                        {ing}
                        <button onClick={() => setIngredients(ingredients.filter((_, idx) => idx !== i))}>
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-wider text-xs">Fitness Goal</Label>
                  <Select value={fitnessGoal} onValueChange={setFitnessGoal}>
                    <SelectTrigger className="border-2 font-serif">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Weight Loss">Weight Loss</SelectItem>
                      <SelectItem value="Muscle Gain">Muscle Gain</SelectItem>
                      <SelectItem value="Maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-wider text-xs">Budget Range</Label>
                  <Select value={budgetRange} onValueChange={setBudgetRange}>
                    <SelectTrigger className="border-2 font-serif">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Budget-friendly">Budget-friendly</SelectItem>
                      <SelectItem value="Moderate">Moderate</SelectItem>
                      <SelectItem value="Gourmet">Gourmet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={() => generate.mutate({ ingredients, fitnessGoal, budgetRange })}
                  disabled={ingredients.length === 0 || generate.isPending}
                  className="w-full h-12 text-lg font-bold uppercase bg-secondary hover:bg-secondary/90 text-white"
                >
                  {generate.isPending ? <Loader2 className="animate-spin" /> : "Plan My Week"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <AnimatePresence mode="wait">
            {plan ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                {grocerySuggestions && (
                  <Card className="bg-primary/5 border-2 border-primary border-dashed overflow-visible">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-2xl font-display text-primary flex items-center gap-2">
                        <Sparkles className="w-6 h-6" />
                        Smart Stock-Up
                      </CardTitle>
                      <p className="text-muted-foreground font-serif italic text-sm">Maximize your pantry's potential with these 3 essentials</p>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {grocerySuggestions.map((item: any, idx: number) => (
                          <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-primary/10">
                            <h4 className="font-bold text-primary mb-1">{item.item}</h4>
                            <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{item.reason}</p>
                            <div className="flex flex-wrap gap-1">
                              {item.dishes.map((dish: string, dIdx: number) => (
                                <span key={dIdx} className="text-[10px] bg-accent/10 text-accent-foreground px-1.5 py-0.5 rounded">
                                  {dish}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid gap-4">
                  {plan.map((day: any, i: number) => (
                  <Card key={i} className="bg-white border-2 border-primary/10 shadow-md hover-elevate overflow-visible">
                    <CardHeader className="bg-primary/5 pb-2">
                      <CardTitle className="flex justify-between items-center text-xl font-display">
                        <span>Day {day.day}: {day.dishName}</span>
                        <div className="flex gap-4 text-sm font-sans font-normal text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {day.prepTime}</span>
                          <span className="flex items-center gap-1"><Flame className="w-4 h-4" /> {day.calories} cal</span>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 font-serif">
                      <p className="text-lg mb-2">{day.description}</p>
                      <div className="bg-accent/5 p-3 rounded border border-accent/20">
                        <p className="text-sm italic"><span className="font-bold uppercase not-italic">Why it fits:</span> {day.why}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>
          ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-4 border-dashed rounded-xl bg-white/50 text-center p-8">
                <Calendar className="w-16 h-16 text-muted-foreground mb-4 opacity-20" />
                <h3 className="text-2xl font-bold font-display text-muted-foreground">Weekly Menu Pending</h3>
                <p className="text-muted-foreground font-serif italic max-w-xs">Fill out your pantry details on the left to generate your 7-day culinary roadmap.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
