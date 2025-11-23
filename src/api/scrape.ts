// pages/api/scrape.ts
import puppeteer from 'puppeteer';
import { NextApiRequest, NextApiResponse } from 'next';
import supabase from '@/lib/superbase';

interface ScrapedWebsite {
  url: string;
  content: string;
}

async function scrapeWebsite(url: string): Promise<string> {
  const browser = await puppeteer.launch({ headless: true });  // Ensure headless mode is enabled
  const page = await browser.newPage();
  
  await page.goto(url, { waitUntil: 'domcontentloaded' });  // Wait for the DOM to load
  
  // Optionally, wait for specific element (e.g., an article or main content area) to appear
  await page.waitForSelector('article'); // Wait for the article to load (modify selector as needed)

  const content = await page.evaluate(() => {
    const article = document.querySelector('article');
    if (article) {
      // You can further clean up the content here if necessary
      return article.innerText.trim();  // Return the text content
    }
    return 'No content found';
  });

  await browser.close();
  return content;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { websites }: { websites: string[] } = req.body;

    try {
      const results: ScrapedWebsite[] = [];

      for (const url of websites) {
        const content = await scrapeWebsite(url);
        results.push({ url, content });

        // Insert the scraped content into Supabase
        const { data, error } = await supabase
          .from('websites')
          .insert([{ url, content: { text: content } }]);

        if (error) {
          console.error('Error saving to Supabase:', error);
        }
      }

      res.status(200).json({ success: true, data: results });
    } catch (error) {
      console.error('Error scraping websites:', error);
      const errorMessage = typeof error === 'object' && error !== null && 'message' in error
        ? (error as { message: string }).message
        : String(error);
      res.status(500).json({ success: false, error: errorMessage });
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }
}
