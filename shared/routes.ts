import { z } from 'zod';
import { insertRecipeSchema, recipes, generateRecipeSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  recipes: {
    list: {
      method: 'GET' as const,
      path: '/api/recipes',
      responses: {
        200: z.array(z.custom<typeof recipes.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/recipes/:id',
      responses: {
        200: z.custom<typeof recipes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/recipes',
      input: insertRecipeSchema,
      responses: {
        201: z.custom<typeof recipes.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/recipes/generate',
      input: generateRecipeSchema,
      responses: {
        200: insertRecipeSchema, // Returns a recipe object (not yet saved to DB)
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/recipes/:id',
      input: insertRecipeSchema.partial(),
      responses: {
        200: z.custom<typeof recipes.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/recipes/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    generatePlan: {
      method: 'POST' as const,
      path: '/api/meal-plans/generate',
      input: z.object({
        ingredients: z.array(z.string()),
        fitnessGoal: z.string(),
        budgetRange: z.string(),
      }),
      responses: {
        200: z.any(), // Array of 7 days
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type RecipeInput = z.infer<typeof api.recipes.create.input>;
export type RecipeResponse = z.infer<typeof api.recipes.create.responses[201]>;
export type GenerateRecipeInput = z.infer<typeof api.recipes.generate.input>;
