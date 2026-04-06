-- AlterTable
ALTER TABLE "User" ADD COLUMN     "notificationSyncTime" INTEGER NOT NULL DEFAULT 5000,
ADD COLUMN     "notificationsEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "profilePicture" TEXT;
