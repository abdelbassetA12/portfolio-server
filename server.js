

require("dotenv").config();
const express = require("express");

const cors = require("cors");
const http = require("http");

const projectRoutes = require("./routes/projects");
const authRoutes = require("./routes/auth");



const mongoose = require('mongoose');




const cookieParser = require('cookie-parser');

const helmet = require("helmet");

const rateLimit = require("express-rate-limit");

const app = express();
//app.use(express.json());

app.use(express.json({
  limit: "10mb"
}));

app.use(cookieParser());
app.use(helmet());


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use(limiter);

//app.use(cors());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));





// 🔥 socket
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;



mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((err) => {
    console.error("MongoDB Connection Error:", err);
  });
 
app.use(
  "/api/auth/login",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10
  })
);

app.use("/api/projects", projectRoutes);
app.use("/api/auth", authRoutes);
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "trading-bot",
    websocket: true,
    trading: "spot"
  });
});

 


// تشغيل السيرفر
server.listen(PORT, () => {
   console.log(`🚀 Server running on port ${PORT}`);
});






