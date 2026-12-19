import { migrate } from '@/db/schema';
import { seedIfEmpty } from '@/db/seed';

export async function initDatabase(): Promise<void> {
  await migrate();
  await seedIfEmpty();
}
