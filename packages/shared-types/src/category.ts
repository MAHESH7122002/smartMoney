import { z } from 'zod';

// Category prediction result
export const categoryPredictionSchema = z.object({
  category: z.string(),
  confidence: z.number().min(0).max(1),
  alternatives: z.array(z.object({
    category: z.string(),
    confidence: z.number().min(0).max(1),
  })).optional(),
});

export type CategoryPrediction = z.infer<typeof categoryPredictionSchema>;
