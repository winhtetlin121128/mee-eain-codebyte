import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { BookReader } from "@/components/book-reader";
import { learningBooks } from "@/data/books";
import { getDb } from "@/db";
import { bookProgress } from "@/db/schema";
import { requireRole } from "@/lib/guards";

export const dynamic = "force-dynamic";

export default async function ReadBookPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const book = learningBooks.find((entry) => entry.id === bookId && entry.fileUrl);
  if (!book) notFound();

  const user = await requireRole("user");
  const progress = (await getDb().select({ readSeconds: bookProgress.readSeconds, xpAwarded: bookProgress.xpAwarded }).from(bookProgress).where(and(eq(bookProgress.userId, user.id), eq(bookProgress.bookId, book.id))).limit(1))[0];
  return <BookReader bookId={book.id} title={book.title} fileUrl={book.fileUrl} initialProgress={progress ?? { readSeconds: 0, xpAwarded: 0 }} />;
}
