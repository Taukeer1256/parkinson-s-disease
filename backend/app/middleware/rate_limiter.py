"""
Rate Limiting Middleware
Provides request rate limiting per IP to protect prediction and inference endpoints.
"""

import time
from fastapi import Request, HTTPException, status
from starlette.middleware.base import BaseHTTPMiddleware
from collections import defaultdict
from typing import Dict, List
from app.core.config import settings


class RateLimiterMiddleware(BaseHTTPMiddleware):
    """In-memory token bucket rate limiter for API endpoints."""

    def __init__(self, app, requests_per_minute: int = 60):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.ip_history: Dict[str, List[float]] = defaultdict(list)

    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host if request.client else "127.0.0.1"
        now = time.time()

        # Clean history older than 60s
        self.ip_history[client_ip] = [
            t for t in self.ip_history[client_ip] if now - t < 60.0
        ]

        # Rate limit check for prediction endpoints
        if request.url.path.startswith("/api/v1/predict"):
            limit = settings.RATE_LIMIT_PREDICT_PER_MINUTE
            if len(self.ip_history[client_ip]) >= limit:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Rate limit exceeded. Maximum {limit} requests per minute allowed."
                )

        self.ip_history[client_ip].append(now)
        response = await call_next(request)
        return response
