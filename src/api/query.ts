// pages/api/query.ts
import { getAiResponse } from '@/lib/openai';
import supabase from '@/lib/superbase';
import { NextApiRequest, NextApiResponse } from 'next';

interface WebsiteContent {
  id: number;
  url: string;
  content: { text: string };
}

async function searchWebsiteContent(query: string): Promise<WebsiteContent[]> {
  const { data, error } = await supabase
    .from('websites')
    .select('*')
    .textSearch('content', query)  // Full-text search for query in content column
    .limit(5);  // Limit the number of results to 5

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { query }: { query: string } = req.body;

    try {
      // Step 1: Search for relevant data in Supabase
      const results = await searchWebsiteContent(query);

      if (results.length === 0) {
        res.status(200).json({ success: false, message: 'No relevant information found.' });
        return;
      }

      // Step 2: Optionally, enhance the response using OpenAI
      const aiResponse = await getAiResponse(query, results.map(item => item.content.text));

      // Step 3: Return the AI response to the frontend
      res.status(200).json({ success: true, response: aiResponse });
    } catch (error) {
      console.error('Error processing query:', error);
      const errorMessage = typeof error === 'object' && error !== null && 'message' in error
        ? (error as { message: string }).message
        : String(error);
      res.status(500).json({ success: false, error: errorMessage });
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }
}
