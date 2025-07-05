
'use server';

/**
 * @fileOverview An AI agent for suggesting professional remarks on leave requests.
 *
 * - suggestRemark - A function that generates a suggested remark for a leave request.
 * - SuggestRemarkInput - The input type for the suggestRemark function.
 * - SuggestRemarkOutput - The return type for the suggestRemark function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRemarkInputSchema = z.object({
    name: z.string().describe('The name of the faculty member requesting leave.'),
    department: z.string().describe('The department of the faculty member.'),
    leaveType: z.string().describe('The type of leave requested.'),
    fromDate: z.string().describe('The start date of the leave request (YYYY-MM-DD).'),
    toDate: z.string().describe('The end date of the leave request (YYYY-MM-DD).'),
    duration: z.number().describe('The total length of the leave in days.'),
    reason: z.string().describe('The reason for the leave request.'),
    role: z.enum(['hod', 'principal']).describe('The role of the person approving the leave (HOD or Principal).'),
    suggestionType: z.enum(['approval', 'rejection']).describe('The type of suggestion to generate (for approval or for rejection).'),
});
export type SuggestRemarkInput = z.infer<typeof SuggestRemarkInputSchema>;


const SuggestRemarkOutputSchema = z.object({
  remark: z.string().describe('A professional and courteous remark for the leave request.'),
});
export type SuggestRemarkOutput = z.infer<typeof SuggestRemarkOutputSchema>;

export async function suggestRemark(input: SuggestRemarkInput): Promise<SuggestRemarkOutput> {
  return suggestRemarkFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRemarkPrompt',
  input: {schema: SuggestRemarkInputSchema},
  output: {schema: SuggestRemarkOutputSchema},
  prompt: `You are an AI assistant for Noble University. Your task is to generate a professional remark for a leave request.

**LEAVE REQUEST DETAILS:**
- Faculty Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}}
- Duration: {{duration}} days
- Reason for Leave: {{{reason}}}

**YOUR ROLE AND ACTION:**
- Your Role: **{{{role}}}**
- Action to Perform: **{{{suggestionType}}}**

**INSTRUCTIONS:**
Follow the instructions for **your specific role ONLY**.

***HOD INSTRUCTIONS:***
*   **If Action is approval:** State that the leave is approved at the departmental level and is being forwarded for the Principal's final approval. Add a professional courtesy like "Please ensure your duties are adequately covered."
*   **If Action is rejection:** Provide a specific, professional reason. For example: "Due to critical project deadlines during this period, this request cannot be approved at this time. Please consider rescheduling."

***PRINCIPAL INSTRUCTIONS:***
*   **If Action is approval:** Provide a clear, final approval of the leave request. The remark should be decisive and professional.
*   **If an Action is rejection:** Provide a final, decisive rejection. Briefly mention that the decision was made after careful review. For example: "After reviewing the request and departmental needs, this leave cannot be approved."

**IMPORTANT:** You are the **{{{role}}}**. You must generate a remark for **{{{suggestionType}}}**. Your response MUST be only the remark text, without any salutations or extra formatting. Do not use generic, repetitive phrases.

Generate the remark now.`,
});


const suggestRemarkFlow = ai.defineFlow(
  {
    name: 'suggestRemarkFlow',
    inputSchema: SuggestRemarkInputSchema,
    outputSchema: SuggestRemarkOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);

