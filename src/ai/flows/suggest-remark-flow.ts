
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
  prompt: `You are an AI assistant tasked with generating professional remarks for leave request approvals. The remark should be tailored to the role of the approver (HOD or Principal).

**Approver Role:** {{role}}

**Leave Request Details:**
- Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}} ({{duration}} days)
- Reason: {{{reason}}}

**Instructions:**
- **If the role is 'hod'**: Generate a remark that approves the request at the department level and forwards it for final approval. It should remind the faculty member to arrange for their duties to be covered. The tone should be encouraging but also emphasize departmental responsibility.
- **If the role is 'principal'**: Generate a remark that gives the final approval. The tone should be formal and confirming.

Generate a single, concise (1-2 sentences) remark suitable for the specified role.`,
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
