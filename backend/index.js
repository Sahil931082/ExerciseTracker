require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// ===== Middleware (VERY IMPORTANT) =====
app.use(cors());
app.use(express.json());               // <-- FIXES req.body
app.use(express.urlencoded({ extended: true }));

// ===== Environment Variables =====
const port = process.env.PORT || 3000;
const uri = process.env.Mongourl;

// ===== MongoDB Connection =====
mongoose.connect(uri);

const db = mongoose.connection;
db.once('open', () => {
  console.log("MongoDB connection established successfully");
});

// ===== Routes =====
app.use('/exercise', require('./routes/exercise_route'));
app.use('/user', require('./routes/user_route'));

app.get('/', (req, res) => {
  res.send("hello world");
});

// ===== Start Server =====
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
