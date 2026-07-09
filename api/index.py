"""Vercel Python entrypoint — re-exports the FastAPI app from backend/main.py.

vercel.json rewrites /api/(.*) to this function, and Vercel delivers the
full original request path to the ASGI app (verified empirically), so the
backend's existing route prefixes (/api/auth, /api/invoices, etc.) match
without any path stripping or mounting needed.
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

from main import app  # noqa: E402
