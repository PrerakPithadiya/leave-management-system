
import { config } from 'dotenv';
config();

import '@/ai/flows/leave-request-summarization.ts';
import '@/ai/flows/suggest-remark-flow.ts';
import '@/ai/flows/suggest-courses-flow.ts';
import '@/ai/tools/serper-search.ts';
