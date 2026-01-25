# MongoDB Setup Guide

## Step 1: Install MongoDB

### Option A: Install MongoDB Community Server (Recommended)
1. Download from: https://www.mongodb.com/try/download/community
2. Choose Windows version
3. Run installer and select "Complete" installation
4. **Important:** Check "Install MongoDB Compass" during installation
5. Choose "Run service as Network Service user" 
6. Complete installation

### Option B: Use Docker (Alternative)
```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Step 2: Verify MongoDB is Running

Open PowerShell and run:
```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# Or check the port
netstat -ano | findstr "27017"
```

You should see MongoDB listening on port 27017.

## Step 3: Connect with MongoDB Compass

1. Open MongoDB Compass (installed with MongoDB)
2. Use this connection string:
   ```
   mongodb://localhost:27017/
   ```
3. Click "Connect"
4. You should see a list of databases

## Step 4: Test Connection from Your App

Run the test script:
```powershell
cd C:\proswam
C:/proswam/.venv/Scripts/python.exe test_mongodb.py
```

If successful, you'll see:
- ✅ Successfully connected to MongoDB!
- Database and collections info
- Test user creation and retrieval

## Step 5: Restart Your Backend

Stop the current backend server (Ctrl+C) and restart it:
```powershell
cd backend
C:/proswam/.venv/Scripts/python.exe -m uvicorn app.main:app --reload --port 8000
```

You should see:
```
Connected to MongoDB at mongodb://localhost:27017/
```

## Step 6: View Data in MongoDB Compass

After registering users through your frontend:

1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017/`
3. Click on `learning_path_db` database
4. Click on `users` collection
5. You'll see all registered users with their details:
   - `_id`: Unique user ID
   - `email`: User email
   - `hashed_password`: Encrypted password
   - `created_at`: Registration timestamp

## Collections Structure

### users
```json
{
  "_id": "uuid-string",
  "email": "user@example.com",
  "hashed_password": "sha256-hash",
  "created_at": "2026-01-25T10:30:00"
}
```

### learning_path_jobs (will be created when users generate learning paths)
```json
{
  "_id": "job-id",
  "user_id": "user-uuid",
  "topic": "Python Programming",
  "days": 30,
  "start_date": "2026-02-01",
  "status": "completed",
  "result": {...},
  "created_at": "2026-01-25T10:35:00"
}
```

## Troubleshooting

### MongoDB Service Not Running
```powershell
# Start MongoDB service
net start MongoDB
```

### Can't Connect to MongoDB
- Check firewall settings
- Verify MongoDB is installed correctly
- Check if port 27017 is being used by another application

### Connection Timeout
- Ensure MongoDB service is running
- Check connection string is correct: `mongodb://localhost:27017/`
- Try connecting with MongoDB Compass first

## Useful MongoDB Compass Features

1. **Documents View**: See all data in a collection
2. **Schema Analysis**: Understand your data structure
3. **Query Bar**: Filter and search documents
4. **Indexes**: Create indexes for better performance
5. **Aggregation Pipeline**: Build complex queries visually

## Security Note

For production, you should:
1. Enable authentication on MongoDB
2. Create a dedicated database user
3. Use connection string: `mongodb://username:password@localhost:27017/`
4. Update the `MONGODB_URI` in your `.env` file
