import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Profile() {
  const { toast } = useToast();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user/profile"],
    queryFn: () => fetch("/api/user/profile").then(r => r.ok ? r.json() : null),
  });

  const [dietPreference, setDietPreference] = useState("");
  const [allergies, setAllergies] = useState("");
  const [fitnessGoal, setFitnessGoal] = useState("");
  const [tastePreference, setTastePreference] = useState("");

  useEffect(() => {
    if (user) {
      setDietPreference(user.dietPreference || "");
      setAllergies((user.allergies || []).join(", "));
      setFitnessGoal(user.fitnessGoal || "");
      setTastePreference(user.tastePreference || "");
    }
  }, [user]);

  const updateProfile = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return res.json();
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["/api/user/profile"], updatedUser);
      toast({
        title: "Profile Updated",
        description: "Your culinary preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allergiesArray = allergies.split(",").map(s => s.trim()).filter(Boolean);
    updateProfile.mutate({
      dietPreference,
      allergies: allergiesArray,
      fitnessGoal,
      tastePreference,
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-medium text-stone-900 mb-2">My Profile</h1>
        <p className="text-stone-500 mb-8">Personalize your AI recipe generation constraints.</p>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-stone-100">
          <div className="space-y-2">
            <Label>Diet Preference</Label>
            <Input
              value={dietPreference}
              onChange={e => setDietPreference(e.target.value)}
              placeholder="e.g. Vegetarian, Keto, Paleo, None"
              className="rounded-xl border-stone-200"
            />
          </div>

          <div className="space-y-2">
            <Label>Allergies (comma separated)</Label>
            <Textarea
              value={allergies}
              onChange={e => setAllergies(e.target.value)}
              placeholder="e.g. Peanuts, Shellfish, Gluten"
              className="rounded-xl border-stone-200"
            />
          </div>

          <div className="space-y-2">
            <Label>Fitness Goal</Label>
            <Input
              value={fitnessGoal}
              onChange={e => setFitnessGoal(e.target.value)}
              placeholder="e.g. High Protein, Weight Loss, Muscle Gain"
              className="rounded-xl border-stone-200"
            />
          </div>

          <div className="space-y-2">
            <Label>Taste Preference</Label>
            <Input
              value={tastePreference}
              onChange={e => setTastePreference(e.target.value)}
              placeholder="e.g. Spicy, Savory, Sweet, Balanced"
              className="rounded-xl border-stone-200"
            />
          </div>

          <Button
            type="submit"
            disabled={updateProfile.isPending}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl h-12 mt-4"
          >
            {updateProfile.isPending ? "Saving..." : "Save Preferences"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
