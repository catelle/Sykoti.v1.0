import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/superbase';

const urls = [
  'https://www.cisa.gov/cybersecurity',
  'https://www.nist.gov/cybersecurity',
  'https://www.ftc.gov/business-guidance/privacy-security',
  'https://staysafeonline.org/',
  'https://www.cybersecurity.org/'
];

export async function POST(request: NextRequest) {
  try {
    const results = [];
    
    for (const url of urls) {
      try {
        const { data, error } = await supabase
          .from('websites')
          .insert({ url })
          .select();
        
        if (error) {
          if (error.message.includes('duplicate')) {
            results.push({ url, status: 'exists' });
          } else {
            results.push({ url, status: 'error', error: error.message });
          }
        } else {
          results.push({ url, status: 'added', id: data[0]?.id });
        }
        
      } catch (err) {
        results.push({ url, status: 'error', error: String(err) });
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Processed ${urls.length} URLs`,
      results
    });
    
  } catch (error) {
    console.error('Error in manual populate:', error);
    return NextResponse.json(
      { error: 'Failed to populate websites' },
      { status: 500 }
    );
  }
}