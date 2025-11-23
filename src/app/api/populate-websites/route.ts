import { NextRequest, NextResponse } from 'next/server';
import populateWebsites from '@/scripts/populate-safety-websites';

export async function POST(request: NextRequest) {
  try {
    const results = await populateWebsites();
    
    return NextResponse.json({
      success: true,
      message: 'Online safety websites populated successfully',
      results
    });
    
  } catch (error) {
    console.error('Error populating websites:', error);
    return NextResponse.json(
      { error: 'Failed to populate websites' },
      { status: 500 }
    );
  }
}