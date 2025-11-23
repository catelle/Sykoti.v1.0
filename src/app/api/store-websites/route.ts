import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/superbase';

export async function POST(request: NextRequest) {
  try {
    const { urls } = await request.json();

    if (!urls || !Array.isArray(urls)) {
      return NextResponse.json({ error: 'URLs array is required' }, { status: 400 });
    }

    const results = [];

    for (const url of urls) {
      try {
        // Store URL in Supabase
        const { data, error } = await supabase
          .from('websites')
          .insert({ url })
          .select();

        if (error) throw error;
        
        results.push({ url, id: data[0]?.id, success: true });
      } catch (error) {
        console.error(`Error storing ${url}:`, error);
        results.push({ url, success: false, error: 'Failed to store' });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Stored ${results.filter(r => r.success).length} out of ${urls.length} URLs`,
      results
    });

  } catch (error) {
    console.error('Error storing websites:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}