"""In-memory sliding-window rate limiter for login and sensitive endpoints."""
import time
from collections import defaultdict, deque
from threading import Lock


class SlidingWindowRateLimiter:
    """Thread-safe sliding window rate limiter keyed by client IP + portal."""

    def __init__(self):
        self._buckets = defaultdict(deque)
        self._lock = Lock()

    def allow(self, key, max_requests, window_seconds):
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= max_requests:
                return False
            bucket.append(now)
            return True

    def reset(self):
        with self._lock:
            self._buckets.clear()


login_rate_limiter = SlidingWindowRateLimiter()
