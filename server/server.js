const express = require("express");
const cors = require('cors');
const cookieParser = require("cookie-parser");
const connectDB = require("./config/mongodb");
const authRoutes = require('./routes/authRoutes')
const userRoute = require('./routes/userRoutes');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 4000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Updated CORS Configuration
const allowedOrigin = ['https://authentication-system-dusky.vercel.app']; // Replace with your frontend URL
app.use(cors({
    origin: allowedOrigin, // Explicitly allow the frontend origin
    credentials: true,     // Allow cookies and credentials
}));

app.use(cookieParser());

// Routes
app.get('/', (req, res) => {
    res.send('API working');
});

app.use('/api/auth',authRoutes);
app.use('/api/user', userRoute);

// Start Server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
