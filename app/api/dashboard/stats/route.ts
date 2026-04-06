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
  const startDateParam = searchParams.get('startDate');
  const endDateParam = searchParams.get('endDate');
  
  // Default to current month if no dates provided
  const startDate = startDateParam ? new Date(startDateParam) : getCurrentMonth();
  const endDate = endDateParam ? new Date(endDateParam) : new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59);

  // Get current balance from all money entries
  const moneyEntries = await prisma.moneyEntry.findMany({
    where: { userId: session.user.id },
  });

  const currentBalance = moneyEntries.reduce((acc, entry) => {
    return entry.type === 'income' ? acc + entry.amount : acc - entry.amount;
  }, 0);

  // Get income for the date range
  const incomeEntries = await prisma.moneyEntry.findMany({
    where: {
      userId: session.user.id,
      type: 'income',
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  const totalIncome = incomeEntries.reduce((acc, entry) => acc + entry.amount, 0);

  // Get budget items for the date range
  const budgetItems = await prisma.budgetItem.findMany({
    where: {
      userId: session.user.id,
      month: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  const totalPlanned = budgetItems.reduce((acc, item) => acc + item.plannedAmount, 0);
  const totalSpent = budgetItems.reduce((acc, item) => acc + item.actualSpent, 0);

  // Budget is auto-calculated from total planned items
  const budget = totalPlanned;

  // Category breakdown
  const categoryBreakdown = budgetItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = { planned: 0, spent: 0 };
    }
    acc[item.category].planned += item.plannedAmount;
    acc[item.category].spent += item.actualSpent;
    return acc;
  }, {} as Record<string, { planned: number; spent: number }>);

  return NextResponse.json({
    currentBalance,
    totalIncome,
    budget,
    totalPlanned,
    totalSpent,
    categoryBreakdown,
    budgetItems,
  });
}
