import { NextRequest, NextResponse } from 'next/server';
import { seedModules } from '@/scripts/seedModules';

export async function POST(request: NextRequest) {
  try {
    const result = await seedModules();
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message
      });
    } else {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in seed-modules API:', error);
    return NextResponse.json(
      { error: 'Failed to seed modules' },
      { status: 500 }
    );
  }
}