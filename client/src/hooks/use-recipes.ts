import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type GenerateRecipeInput, type InsertRecipe } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useRecipes() {
  return useQuery({
    queryKey: [api.recipes.list.path],
    queryFn: async () => {
      const res = await fetch(api.recipes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch menu");
      return api.recipes.list.responses[200].parse(await res.json());
    },
  });
}

export function useRecipe(id: number) {
  return useQuery({
    queryKey: [api.recipes.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.recipes.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch recipe");
      return api.recipes.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useGenerateRecipe() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: GenerateRecipeInput) => {
      // Small delay to simulate "Cooking" if API is too fast, for better UX
      const minTime = new Promise(resolve => setTimeout(resolve, 2000));
      
      const fetchPromise = fetch(api.recipes.generate.path, {
        method: api.recipes.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      const [res] = await Promise.all([fetchPromise, minTime]);

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.recipes.generate.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("The kitchen is busy! Please try again.");
      }
      return api.recipes.generate.responses[200].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Kitchen Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useSaveRecipe() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertRecipe) => {
      const res = await fetch(api.recipes.create.path, {
        method: api.recipes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.recipes.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to add to menu");
      }
      return api.recipes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.recipes.list.path] });
      toast({
        title: "Order Up!",
        description: "Recipe has been added to your menu.",
      });
    },
    onError: (error) => {
      toast({
        title: "Could not save",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.recipes.delete.path, { id });
      const res = await fetch(url, { 
        method: api.recipes.delete.method, 
        credentials: "include" 
      });
      
      if (!res.ok) throw new Error("Failed to remove item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.recipes.list.path] });
      toast({
        title: "86'd!",
        description: "Item removed from the menu.",
      });
    },
  });
}
