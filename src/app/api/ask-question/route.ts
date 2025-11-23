import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/superbase';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as cheerio from 'cheerio';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

async function scrapeWebsite(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);
    
    // Remove script and style elements
    $('script, style').remove();
    
    // Extract text content
    const content = $('body').text().replace(/\s+/g, ' ').trim();
    return content.substring(0, 3000); // Limit content length
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
    return '';
  }
}

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // Get stored website URLs from Supabase
    const { data: websites, error } = await supabase
      .from('websites')
      .select('url, content');
    
    if (error) {
      return NextResponse.json({ error: 'Failed to fetch websites' }, { status: 500 });
    }

    if (!websites || websites.length === 0) {
      return NextResponse.json({ error: 'No websites found in database' }, { status: 404 });
    }

    // Use stored content or scrape if needed
    const contentData = await Promise.all(
      websites.map(async (website) => {
        let content = website.content?.text || '';
        
        // If no stored content, scrape it
        if (!content) {
          content = await scrapeWebsite(website.url);
          
          // Store scraped content back to database
          await supabase
            .from('websites')
            .update({ content: { text: content } })
            .eq('url', website.url);
        }
        
        return { url: website.url, content };
      })
    );

    // Filter out empty content
    const validContent = contentData.filter(item => item.content.length > 0);

    if (validContent.length === 0) {
      return NextResponse.json({ error: 'No content could be scraped' }, { status: 404 });
    }

    // Prepare context for OpenAI
    const context = validContent
      .map(item => `Source: ${item.url}\nContent: ${item.content}`)
      .join('\n\n');

    // Generate answer using Gemini
    const prompt = `You are a helpful cybersecurity assistant. Based on the following website content, please answer this question: "${question}"

Website Content:
${context}

Please provide a clear, helpful answer and cite your sources.`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text() || 'No answer generated';

    // Store query and response in Supabase
    await supabase
      .from('queries')
      .insert({
        user_query: question,
        response: answer
      });

    return NextResponse.json({
      success: true,
      question,
      answer,
      sources: validContent.map(item => item.url)
    });

  } catch (error) {
    console.error('Error processing question:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}