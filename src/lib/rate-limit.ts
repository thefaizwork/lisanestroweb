type Entry = { count: number; resetAt: number };

export function createLimiter(max: number, windowMs: number) {
  const entries = new Map<string, Entry>();

  function active(key: string) {
    const now = Date.now();
    if (entries.size > 1000) {
      for (const [k, v] of entries) if (v.resetAt <= now) entries.delete(k);
    }
    const entry = entries.get(key);
    return entry && entry.resetAt > now ? entry : undefined;
  }

  return {
    blocked: (key: string) => (active(key)?.count ?? 0) >= max,
    // Fixed window: the window starts at the first hit and is not extended by later hits.
    hit(key: string) {
      const entry = active(key);
      if (entry) entry.count += 1;
      else entries.set(key, { count: 1, resetAt: Date.now() + windowMs });
    },
    reset: (key: string) => void entries.delete(key),
  };
}

export function clientKey(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}
