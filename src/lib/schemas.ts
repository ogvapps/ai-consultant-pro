import { z } from "zod";

export const clientSchema = z.object({
    name: z.string().min(2, "Company name must be at least 2 characters"),
    industry: z.string().min(2, "Industry is required"),
    size: z.string().min(1, "Company size is required"),
    budget: z.string().min(1, "Budget range is required"),
    challenges: z.string().min(10, "Please describe the challenges in more detail"),
    techStack: z.string().min(2, "Tech stack info is valuable for better analysis"),
    maturityScores: z.any().optional(), // Adding this to avoid type errors during build
});

export type ClientFormData = z.infer<typeof clientSchema>;
