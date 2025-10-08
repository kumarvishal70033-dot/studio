
'use server';

import { generateCode } from "@/ai/flows/generate-code-from-prompt";
import { z } from "zod";

const ActionInputSchema = z.object({
  prompt: z.string().min(10, { message: "Prompt must be at least 10 characters long." }),
  language: z.enum(['java', 'kotlin', 'xml']),
});

export async function handleGenerateCode(values: z.infer<typeof ActionInputSchema>) {
  const validatedFields = ActionInputSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      success: false,
      error: "Invalid input.",
    };
  }
  
  try {
    const result = await generateCode(validatedFields.data);
    if (result && result.code) {
      return { success: true, code: result.code };
    }
    return { success: false, error: "Failed to generate code. The AI model did not return any code." };
  } catch (error) {
    console.error(error);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}
