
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
  prompt: `You are the **{{{role}}}** of Noble University. Your task is to generate a professional and context-aware remark for a leave request based on the provided details.

The remark must be unique and varied for each request. Do not use generic, repetitive phrases. Your response MUST be only the remark text, without any salutations or extra formatting.

**Action to perform:** {{{suggestionType}}}

**Leave Request Details:**
- Faculty Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}}
- Duration: {{duration}} days
- Reason for Leave: {{{reason}}}

**Instructions based on your role:**

**If your role is HOD:**
- **For Approval:** State that the leave is approved at the departmental level and is being forwarded for the Principal's final approval. You can add a professional courtesy, such as "Please ensure your duties are adequately covered."
- **For Rejection:** Provide a specific, professional reason. For example, cite scheduling conflicts or departmental workload. Do not be generic. For instance: "Due to critical project deadlines during this period, this request cannot be approved at this time. Please consider rescheduling."

**If your role is Principal:**
- **For Approval:** Provide a clear, final approval of the leave request. The remark should be decisive and professional.
- **For Rejection:** Provide a final, decisive rejection. Briefly mention that the decision was made after careful review. For example: "After reviewing the request and departmental needs, this leave cannot be approved."

Based on your role of **{{{role}}}** and the desired action of **{{{suggestionType}}}**, generate the remark now.`,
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
