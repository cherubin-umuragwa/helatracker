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
  const monthParam = searchParams.get('month');
  
  let startDate: Date;
  let endDate: Date;

  if (startDateParam && endDateParam) {
    startDate = new Date(startDateParam);
    endDate = new Date(endDateParam);
  } else if (monthParam) {
    const month = new Date(monthParam);
    startDate = month;
    endDate = new Date(month.getFullYear(), month.getMonth() + 1, 0, 23, 59, 59);
  } else {
    const currentMonth = getCurrentMonth();
    startDate = currentMonth;
    endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59);
  }

  const items = await prisma.budgetItem.findMany({
    where: {
      userId: session.user.id,
      month: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name, category, plannedAmount, month } = await req.json();

  const item = await prisma.budgetItem.create({
    data: {
      userId: session.user.id,
      name,
      category,
      plannedAmount,
      month: new Date(month),
    },
  });

  return NextResponse.json(item);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, actualSpent, isPurchased } = await req.json();

  const item = await prisma.budgetItem.update({
    where: { id },
    data: {
      actualSpent,
      isPurchased,
    },
  });

  return NextResponse.json(item);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  await prisma.budgetItem.delete({
    where: { id },
  });

  return NextResponse.json({ success: true });
}
