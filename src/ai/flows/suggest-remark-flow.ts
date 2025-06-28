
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
  prompt: `You are an AI assistant whose only job is to generate a professional remark for a leave request approval. Your response MUST be only the remark text and nothing else. Do not include any code, special characters, or formatting.

Based *strictly* on the **Approver's Role** provided below, select ONE of the following remark templates and generate the final text.

**Approver's Role:** {{{role}}}

---
**Role-Based Templates:**

**If Role is "hod":**
"Approved at the department level and forwarded for final approval. Please ensure your duties are covered during your absence."

**If Role is "principal":**
"The leave request is formally approved."
---

**Leave Request Details (for context, do not include in output):**
- Faculty Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}}
- Duration: {{duration}} days
- Reason: {{{reason}}}

Now, generate the single, appropriate remark based on the **Approver's Role**.`,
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
