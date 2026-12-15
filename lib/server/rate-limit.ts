// Fixed-window rate limiting in memory. The site runs as one pod, so this is enough to stop
// form floods and password guessing; Cloudflare sits in front for anything larger.
type Window = { count: number; resetAt: number };

export class RateLimiter {
  private hits = new Map<string, Window>();
  private limit: number;
  private windowMs: number;
  constructor(limit: number, windowMs: number) {
    this.limit = limit;
    this.windowMs = windowMs;
  }

  /** Records one attempt for `key`. Returns false once the limit for the window is used up. */
  take(key: string, now = Date.now()): boolean {
    const w = this.hits.get(key);
    if (!w || w.resetAt <= now) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      if (this.hits.size > 10_000) this.sweep(now);
      return true;
    }
    w.count += 1;
    return w.count <= this.limit;
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  private sweep(now: number) {
    for (const [k, w] of this.hits) if (w.resetAt <= now) this.hits.delete(k);
  }
}
