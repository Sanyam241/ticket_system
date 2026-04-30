from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ticket_db")

class MongoDB:
    client = None
    db = None
    
    @classmethod
    def connect(cls):
        try:
            cls.client = MongoClient(MONGO_URL)
            cls.db = cls.client[DATABASE_NAME]
            cls.client.admin.command("ping")
            print("✓ MongoDB connected")
            return cls.db
        except Exception as e:
            print(f"✗ MongoDB error: {e}")
            raise
    
    @classmethod
    def get_db(cls):
        if cls.db is None:
            cls.connect()
        return cls.db

def get_tickets_collection():
    db = MongoDB.get_db()
    return db["tickets"]