import os
from supabase import create_client, Client
from dotenv import load_dotenv

# We'll use environment variables for Supabase credentials
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

def get_supabase() -> Client:
    if not SUPABASE_URL:
        print("CRITICAL: SUPABASE_URL is missing in .env")
        return None
    if not SUPABASE_KEY:
        print("CRITICAL: SUPABASE_SERVICE_ROLE_KEY is missing in .env")
        return None
        
    try:
        print(f"Connecting to Supabase at: {SUPABASE_URL}")
        return create_client(SUPABASE_URL, SUPABASE_KEY)
    except Exception as e:
        print(f"FAILED to initialize Supabase client: {e}")
        return None

db = get_supabase()
