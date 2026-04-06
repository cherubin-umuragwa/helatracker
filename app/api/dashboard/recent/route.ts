import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get recent money entries (last 10)
    const recentEntries = await prisma.moneyEntry.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 10,
    });

    // Separate into expenses and income
    const expenses = recentEntries.filter(e => e.type === 'expense').slice(0, 5);
    const income = recentEntries.filter(e => e.type === 'income').slice(0, 5);

    return NextResponse.json({
      expenses,
      income,
    });
  } catch (error) {
    console.error('Error fetching recent entries:', error);
    return NextResponse.json({ error: 'Failed to fetch recent entries' }, { status: 500 });
  }
}
