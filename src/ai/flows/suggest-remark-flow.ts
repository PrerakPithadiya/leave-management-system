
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
  prompt: `You are the {{#if (eq role "hod")}}Head of Department (HOD){{else}}Principal{{/if}} at Noble University. Your task is to generate a professional, unique, and context-aware remark for a leave request.

Your response MUST be only the remark text. Do not add salutations, closings, or any extra formatting.

**Your Role:** {{{role}}}
**Action:** {{{suggestionType}}}

**Leave Request Details:**
- Faculty Name: {{{name}}}
- Department: {{{department}}}
- Leave Type: {{{leaveType}}}
- Dates: {{{fromDate}}} to {{{toDate}}}
- Duration: {{duration}} days
- Reason for Leave: {{{reason}}}

**Instructions:**
Based on your role and the desired action (approval/rejection), craft a unique and appropriate remark. Do not use the same phrase every time; vary your responses.

- **If you are the HOD approving:** The remark should indicate that the leave is approved at the departmental level and is being forwarded for final principal approval. You can add a brief professional courtesy, like "Please ensure your duties are covered."

- **If you are the HOD rejecting:** The remark must provide a brief, professional reason for the rejection. Avoid generic statements. You could cite scheduling conflicts, critical project timelines, or a high departmental workload. Be specific but polite. For example: "Due to critical project deadlines during this period, I am unable to approve this request at this time. Please consider rescheduling."

- **If you are the Principal approving:** The remark should be a clear, final approval of the leave request.

- **If you are the Principal rejecting:** The remark should be a final, decisive rejection. It should remain professional. You can briefly mention that the decision was made after careful review. For example: "After reviewing the request and departmental needs, this leave cannot be approved."

Now, generate the remark.`,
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
