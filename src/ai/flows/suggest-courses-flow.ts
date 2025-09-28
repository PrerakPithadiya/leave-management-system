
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
import { searchSerper } from '../tools/serper-search';

const SuggestCoursesInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  department: z.string().describe('The academic department of the student.'),
  interests: z.string().describe('A comma-separated list of the student\'s interests or topics they want to learn about.'),
});
export type SuggestCoursesInput = z.infer<typeof SuggestCoursesInputSchema>;

const SuggestCoursesOutputSchema = z.object({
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
  tools: [searchSerper],
  prompt: `You are an expert academic advisor at Noble University. Your task is to suggest 2-3 interesting and relevant elective courses for a student.

Student Name: {{{studentName}}}
Department: {{{department}}}
Interests: {{{interests}}}

First, use the search tool to find cutting-edge topics, valuable skills, or interdisciplinary connections related to the student's department and stated interests.

Then, based on your search results and your own expertise, suggest a diverse set of elective courses from OTHER departments that would complement their main field of study, broaden their horizons, or teach a valuable skill.

For each suggestion, provide a brief, one-sentence reason why it's a great choice for a student in their specific department, referencing what you learned from your search if applicable.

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
