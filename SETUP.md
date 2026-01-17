# Quick Setup Guide

## Step 1: Install Dependencies

Run this command in the root directory:
```bash
npm run install-all
```

This will install dependencies for:
- Root package (concurrently for running both servers)
- Backend server
- Frontend React app

## Step 2: Set Up MongoDB

### Option A: Local MongoDB
1. Install MongoDB on your system
2. Start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

### Option B: MongoDB Atlas (Cloud)
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get your connection string
4. Update `MONGODB_URI` in `server/.env`

## Step 3: Configure Environment Variables

Create a file named `.env` in the `server` directory:

```env
MONGODB_URI=mongodb://localhost:27017/nexus
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
PORT=5000
```

**Important:** Change the `JWT_SECRET` to a random secure string in production!

## Step 4: Start the Application

### Option A: Run Both Servers Together
```bash
npm run dev
```

### Option B: Run Separately

**Terminal 1 - Backend:**
```bash
cd server
npm install
npm start
```

**Terminal 2 - Frontend:**
```bash
cd client
npm install
npm start
```

## Step 5: Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## First Steps

1. **Register a new account**
   - Go to http://localhost:3000/register
   - Choose role: Investor or Entrepreneur
   - Fill in your details

2. **Login**
   - Use your credentials to login
   - You'll be redirected to the dashboard

3. **Explore Features**
   - Update your profile
   - Schedule a meeting
   - Upload documents
   - Try the payment system (mock)

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For MongoDB Atlas, whitelist your IP address

### Port Already in Use
- Change `PORT` in `server/.env` (backend)
- Change port in `client/package.json` scripts (frontend)

### Module Not Found
- Run `npm install` in the specific directory
- Delete `node_modules` and reinstall

### CORS Errors
- Make sure backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend (defaults to http://localhost:5000/api)

## Testing the Application

1. **Create Two Accounts**
   - One as Investor
   - One as Entrepreneur

2. **Test Meeting Flow**
   - Login as Investor
   - Schedule meeting with Entrepreneur
   - Login as Entrepreneur
   - Accept the meeting
   - Join video call

3. **Test Documents**
   - Upload a PDF document
   - Sign it with e-signature
   - Download it

4. **Test Payments**
   - Make a deposit
   - Transfer money to another user
   - View transaction history

## Notes for Beginners

- This is a learning project, so code is kept simple and well-commented
- All features are functional but use mock implementations where appropriate
- Payment system is completely mocked (no real money)
- 2FA shows OTP in console/response (not real SMS/Email)
- Video calling works but may need additional servers for production

## Need Help?

Check the main README.md for detailed documentation of all features and API endpoints.
