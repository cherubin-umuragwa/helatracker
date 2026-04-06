import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function POST() {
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

    // Get all budget items
    const budgetItems = await prisma.budgetItem.findMany({
      where: { userId: user.id },
    });

    const newNotifications = [];

    for (const item of budgetItems) {
      let notificationType: string | null = null;
      let message = '';

      // Check if over budget
      if (item.actualSpent > item.plannedAmount) {
        notificationType = 'over-budget';
        const overAmount = (item.actualSpent - item.plannedAmount).toFixed(2);
        message = `Your spending on "${item.name}" has exceeded the planned budget by $${overAmount}. Planned: $${item.plannedAmount.toFixed(2)}, Spent: $${item.actualSpent.toFixed(2)}.`;
      }
      // Check if budget is fully depleted
      else if (item.actualSpent === item.plannedAmount) {
        notificationType = 'budget-depleted';
        message = `The budget for "${item.name}" has been fully spent. You have used all $${item.plannedAmount.toFixed(2)} allocated for this item.`;
      }
      // Check if low budget (1-10% remaining)
      else {
        const remaining = item.plannedAmount - item.actualSpent;
        const percentageRemaining = (remaining / item.plannedAmount) * 100;
        if (percentageRemaining > 0 && percentageRemaining <= 10) {
          notificationType = 'low-budget';
          message = `Warning: Only ${percentageRemaining.toFixed(1)}% ($${remaining.toFixed(2)}) of the budget remains for "${item.name}". Planned: $${item.plannedAmount.toFixed(2)}, Spent: $${item.actualSpent.toFixed(2)}.`;
        }
      }

      if (notificationType) {
        // Use upsert to prevent duplicates - will update if exists, create if not
        try {
          const notification = await prisma.notification.upsert({
            where: {
              userId_budgetItemId_type: {
                userId: user.id,
                budgetItemId: item.id,
                type: notificationType,
              },
            },
            update: {
              // Update the notification with latest data (but don't un-dismiss it)
              budgetItemName: item.name,
              category: item.category,
              message,
              plannedAmount: item.plannedAmount,
              actualSpent: item.actualSpent,
              updatedAt: new Date(),
            },
            create: {
              userId: user.id,
              budgetItemId: item.id,
              budgetItemName: item.name,
              category: item.category,
              type: notificationType,
              message,
              plannedAmount: item.plannedAmount,
              actualSpent: item.actualSpent,
            },
          });
          
          // Only count as new if it was just created (check if createdAt is very recent)
          const isNew = new Date().getTime() - new Date(notification.createdAt).getTime() < 1000;
          if (isNew) {
            newNotifications.push(notification);
          }
        } catch (error) {
          console.error('Error creating/updating notification:', error);
        }
      }
    }

    return NextResponse.json({ 
      message: 'Notifications generated',
      count: newNotifications.length,
      notifications: newNotifications,
    });
  } catch (error) {
    console.error('Error generating notifications:', error);
    return NextResponse.json({ error: 'Failed to generate notifications' }, { status: 500 });
  }
}
