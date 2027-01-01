// Continues after an Error
export async function runEach<T>(ids: string[], run: (id: string) => Promise<T>) {
  const done: { id: string; result: T }[] = [];
  const failed: { id: string; error: string }[] = [];

  for (const id of new Set(ids)) {
    try {
      done.push({ id, result: await run(id) });
    } catch (error) {
      if (ids.length === 1) throw error;
      failed.push({ id, error: error instanceof Error ? error.message : String(error) });
    }
  }

  return { done, failed: failed.length ? failed : undefined };
}
