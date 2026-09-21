/*
  Warnings:

  - You are about to drop the column `authorId` on the `Chat` table. All the data in the column will be lost.
  - Added the required column `author` to the `Chat` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Chat" DROP CONSTRAINT "Chat_authorId_fkey";

-- AlterTable
ALTER TABLE "Chat" DROP COLUMN "authorId",
ADD COLUMN     "author" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_author_fkey" FOREIGN KEY ("author") REFERENCES "User"("username") ON DELETE RESTRICT ON UPDATE CASCADE;
