
'use server';

/**
 * @fileOverview A leave request summarization AI agent.
 *
 * - summarizeLeaveRequest - A function that summarizes the leave request.
 * - SummarizeLeaveRequestInput - The input type for the summarizeLeaveRequest function.
 * - SummarizeLeaveRequestOutput - The return type for the summarizeLeaveRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLeaveRequestInputSchema = z.object({
  facultyId: z.string().describe('The ID of the faculty member requesting leave.'),
  name: z.string().describe('The name of the faculty member requesting leave.'),
  leaveType: z.string().describe('The type of leave requested (e.g., sick leave, vacation).'),
  fromDate: z.string().describe('The start date of the leave request (YYYY-MM-DD).'),
  toDate: z.string().describe('The end date of the leave request (YYYY-MM-DD).'),
  duration: z.number().describe('The total length of the leave in days.'),
  region: z.string().describe('The geographical region for the leave.'),
  reason: z.string().describe('The reason for the leave request.'),
  status: z.string().describe('The current status of the leave request.'),
  hodRemark: z.string().describe('Remarks from the Head of Department (HOD).').optional(),
  principalRemark: z.string().describe('Remarks from the Principal.').optional(),
});
export type SummarizeLeaveRequestInput = z.infer<typeof SummarizeLeaveRequestInputSchema>;

const SummarizeLeaveRequestOutputSchema = z.object({
  summary: z.string().describe('A brief summary of the leave request.'),
});
export type SummarizeLeaveRequestOutput = z.infer<typeof SummarizeLeaveRequestOutputSchema>;

export async function summarizeLeaveRequest(input: SummarizeLeaveRequestInput): Promise<SummarizeLeaveRequestOutput> {
  return summarizeLeaveRequestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeLeaveRequestPrompt',
  input: {schema: SummarizeLeaveRequestInputSchema},
  output: {schema: SummarizeLeaveRequestOutputSchema},
  prompt: `You are an AI assistant that summarizes leave requests for faculty members.  Your goal is to provide a concise and informative summary that captures the key details of the request, including the faculty member's name and ID, the type of leave, the duration (from and to dates), total days, region, and the reason for the leave.  Also include any remarks from the HOD or Principal, if available.  The summary should be no more than three sentences.

Here are the details of the leave request:

Faculty ID: {{{facultyId}}}
Name: {{{name}}}
Leave Type: {{{leaveType}}}
From Date: {{{fromDate}}}
To Date: {{{toDate}}}
Duration: {{{duration}}} days
Region: {{{region}}}
Reason: {{{reason}}}
Status: {{{status}}}
HOD Remark: {{{hodRemark}}}
Principal Remark: {{{principalRemark}}}

Summary: `,
});

const summarizeLeaveRequestFlow = ai.defineFlow(
  {
    name: 'summarizeLeaveRequestFlow',
    inputSchema: SummarizeLeaveRequestInputSchema,
    outputSchema: SummarizeLeaveRequestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
