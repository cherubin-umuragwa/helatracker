import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import { getCurrentMonth } from '@/lib/utils';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const monthParam = searchParams.get('month');
  const month = monthParam ? new Date(monthParam) : getCurrentMonth();

  const budget = await prisma.budget.findUnique({
    where: {
      userId_month: {
        userId: session.user.id,
        month,
      },
    },
  });

  return NextResponse.json(budget);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { totalBudget, month } = await req.json();

  const budget = await prisma.budget.upsert({
    where: {
      userId_month: {
        userId: session.user.id,
        month: new Date(month),
      },
    },
    update: {
      totalBudget,
    },
    create: {
      userId: session.user.id,
      totalBudget,
      month: new Date(month),
    },
  });

  return NextResponse.json(budget);
}
