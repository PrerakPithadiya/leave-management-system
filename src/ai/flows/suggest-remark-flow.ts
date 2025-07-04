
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
    suggestionType: z.enum(['approval', 'rejection']).describe('The type of suggestion to generate (for approval or rejection).'),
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
  prompt: `You are an AI assistant whose only job is to generate a professional remark for a leave request. Your response MUST be only the remark text and nothing else. Do not include any code, special characters, or formatting.

Based *strictly* on the **Approver's Role** and **Suggestion Type** provided below, select ONE of the following remark templates and generate the final text.

**Approver's Role:** {{{role}}}
**Suggestion Type:** {{{suggestionType}}}

---
**Role-Based Templates:**

**If Role is "hod":**
  **If Suggestion Type is "approval":**
    "Approved at the department level and forwarded for final approval. Please ensure your duties are covered during your absence."
  **If Suggestion Type is "rejection":**
    "This leave request cannot be approved at this time due to departmental scheduling conflicts. Please connect with me to discuss alternative dates if possible."

**If Role is "principal":**
  **If Suggestion Type is "approval":**
    "The leave request is formally approved."
  **If Suggestion Type is "rejection":**
    "After careful review, the leave request cannot be approved at this time. Please see the HOD's remarks for additional context."
---

**Leave Request Details (for context, do not include in output):**
- Faculty Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}}
- Duration: {{duration}} days
- Reason: {{{reason}}}

Now, generate the single, appropriate remark based on the **Approver's Role** and **Suggestion Type**.`,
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
