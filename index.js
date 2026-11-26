import { MongoClient } from "mongodb";
import express from "express";
import "dotenv/config";
import cors from "cors";

const app = express();
const PORT = 8000;
app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You Successfully connected to MongoDB");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
const mongoClient = await connectToMongoDB();
const db = mongoClient.db("wanderlustProject");
const destinationCollection = db.collection("destinations");

app.post("/add-destination", async (req, res) => {
  const data = req.body;
  const result = await destinationCollection.insertOne(data);

  res.send(result);
});

app.get("/", (req, res) => {
  res.send({ msg: "Server is running fine!" });
});
app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
