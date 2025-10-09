require("dotenv").config();
// app.use(cors());
const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;
const uri = process.env.MONGO_URI;

let lessonsCollection;
let ordersCollection;


// Connect to MongoDB
MongoClient.connect(uri)
  .then((client) => {
    const db = client.db("schoolApp");
    lessonsCollection = db.collection("lessons");
    ordersCollection = db.collection("orders");  //  added this line
    console.log(" Connected to MongoDB");

    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })

// GET all lessons
app.get("/lessons", async (req, res) => {
  try {
    const lessons = await lessonsCollection.find().toArray();
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch lessons" });
  }
});

// POST: Save new order
app.post("/orders", async (req, res) => {
  try {
    const order = req.body;

    if (!order.name || !order.phone || !order.lessons || !Array.isArray(order.lessons)) {
      return res.status(400).json({ error: "Invalid order data" });
    }

    const result = await ordersCollection.insertOne(order);
    res.status(201).json({ message: "Order placed successfully", orderId: result.insertedId });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).json({ error: "Failed to save order" });
  }
});


const { ObjectId } = require("mongodb");

// PUT: Update available spaces for a lesson
app.put("/lessons/:id", async (req, res) => {
  const lessonId = req.params.id;
  const { spaces } = req.body;

  if (spaces === undefined) {
    return res.status(400).json({ error: "Spaces field is required" });
  }

  try {
    const result = await lessonsCollection.updateOne(
      { _id: new ObjectId(lessonId) },
      { $set: { spaces: spaces } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ error: "Lesson not found or no change made" });
    }

    res.json({ message: "Lesson spaces updated successfully" });
  } catch (error) {
    console.error("Error updating lesson:", error);
    res.status(500).json({ error: "Failed to update lesson spaces" });
  }
});
