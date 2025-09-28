
'use server';
/**
 * @fileOverview An AI agent for suggesting elective courses for students.
 *
 * - suggestCourses - A function that generates course suggestions.
 * - SuggestCoursesInput - The input type for the suggestCourses function.
 * - SuggestCoursesOutput - The return type for the suggestCourses function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const SuggestCoursesInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  department: z.string().describe('The academic department of the student.'),
});
export type SuggestCoursesInput = z.infer<typeof SuggestCoursesInputSchema>;

export const SuggestCoursesOutputSchema = z.object({
  suggestions: z.array(
    z.object({
      courseName: z.string().describe('The name of the suggested elective course.'),
      reason: z.string().describe('A brief, compelling reason why this course is a good fit for the student.'),
    })
  ).describe('A list of 2-3 personalized course suggestions.'),
});
export type SuggestCoursesOutput = z.infer<typeof SuggestCoursesOutputSchema>;

export async function suggestCourses(input: SuggestCoursesInput): Promise<SuggestCoursesOutput> {
    return suggestCoursesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCoursesPrompt',
  input: { schema: SuggestCoursesInputSchema },
  output: { schema: SuggestCoursesOutputSchema },
  prompt: `You are an expert academic advisor at Noble University. Your task is to suggest 2-3 interesting and relevant elective courses for a student.

Student Name: {{{studentName}}}
Department: {{{department}}}

Based on their department, suggest a diverse set of elective courses from OTHER departments that would complement their main field of study, broaden their horizons, or teach a valuable skill.

For each suggestion, provide a brief, one-sentence reason why it's a great choice for a student in their specific department. For example, for a Computer Science student, you might suggest "Introduction to Graphic Design" with the reason "To develop a sense of aesthetics and UI/UX principles which is valuable for software development."

Do not suggest courses from within the student's own department. The suggestions should be creative and cross-disciplinary.

Generate the course suggestions now.
`,
});

const suggestCoursesFlow = ai.defineFlow(
  {
    name: 'suggestCoursesFlow',
    inputSchema: SuggestCoursesInputSchema,
    outputSchema: SuggestCoursesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
