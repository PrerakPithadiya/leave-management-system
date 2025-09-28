'use server';
/**
 * @fileoverview A Genkit tool for performing web searches using the Serper API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SerperSearchInputSchema = z.object({
  query: z.string().describe('The search query.'),
});

// This schema is a simplified version of the full Serper API response.
// We are primarily interested in the organic search results.
const SerperSearchOutputSchema = z.object({
  organic: z.array(z.object({
    title: z.string().optional(),
    link: z.string().optional(),
    snippet: z.string().optional(),
    position: z.number().optional(),
  })).optional(),
});


export const searchSerper = ai.defineTool(
  {
    name: 'searchSerper',
    description: 'Performs a web search using the Serper.dev API to find real-time information, articles, and trends on a given topic. Useful for enriching academic course recommendations with current information.',
    inputSchema: SerperSearchInputSchema,
    outputSchema: SerperSearchOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey) {
      throw new Error('SERPER_API_KEY is not defined in environment variables.');
    }

    try {
      // NOTE: This is a placeholder for the actual fetch call.
      // In a real environment, you would use 'node-fetch' or a similar library.
      console.log(`Simulating Serper API call for query: ${input.query}`);
      const response = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q: input.query }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Serper API request failed:', errorBody);
        throw new Error(`Serper API request failed with status ${response.status}`);
      }

      return await response.json();
      
    } catch (error) {
      console.error('Error calling Serper API:', error);
      // Return a structured error or an empty result so the flow can continue.
      return { organic: [] };
    }
  }
);