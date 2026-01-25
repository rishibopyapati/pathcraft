"""
MongoDB Connection Test Script
Run this after installing MongoDB to verify the connection works
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def test_mongodb_connection():
    print("Testing MongoDB connection...")
    
    # Connection string
    MONGODB_URI = "mongodb://localhost:27017/"
    DB_NAME = "learning_path_db"
    
    try:
        # Connect to MongoDB
        client = AsyncIOMotorClient(MONGODB_URI)
        
        # Test the connection
        await client.admin.command('ping')
        print("✅ Successfully connected to MongoDB!")
        
        # Get database
        db = client[DB_NAME]
        
        # List collections
        collections = await db.list_collection_names()
        print(f"\n📁 Database: {DB_NAME}")
        print(f"📋 Existing collections: {collections if collections else 'None (new database)'}")
        
        # Create a test user
        users_collection = db["users"]
        test_user = {
            "_id": "test-user-123",
            "email": "test@example.com",
            "created_at": "2026-01-25T00:00:00"
        }
        
        # Insert test document
        result = await users_collection.insert_one(test_user)
        print(f"\n✅ Test user inserted with ID: {result.inserted_id}")
        
        # Retrieve test document
        found_user = await users_collection.find_one({"_id": "test-user-123"})
        print(f"✅ Test user retrieved: {found_user['email']}")
        
        # Delete test document
        await users_collection.delete_one({"_id": "test-user-123"})
        print("✅ Test user deleted")
        
        # Close connection
        client.close()
        print("\n✅ MongoDB connection test completed successfully!")
        print("\nYou can now:")
        print("1. Open MongoDB Compass")
        print("2. Connect using: mongodb://localhost:27017/")
        print("3. View the 'learning_path_db' database")
        
    except Exception as e:
        print(f"❌ Error connecting to MongoDB: {e}")
        print("\nPlease ensure:")
        print("1. MongoDB is installed")
        print("2. MongoDB service is running")
        print("3. Connection string is correct: mongodb://localhost:27017/")

if __name__ == "__main__":
    asyncio.run(test_mongodb_connection())
