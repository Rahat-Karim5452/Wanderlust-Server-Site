import { MongoClient } from "mongodb";
import express from "express";

const app = express();
const PORT = 8000;

const client = new MongoClient(process.env.MONGODB_URL);
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You Successfully connected to MongoDB");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
connectToMongoDB();

app.get("/", (req, res) => {
  res.send({ msg: "Server is running fine!" });
});
app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
