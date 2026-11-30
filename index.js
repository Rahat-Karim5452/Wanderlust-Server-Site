import { MongoClient, ObjectId } from "mongodb";
import express from "express";
import "dotenv/config";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 8000;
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
const bookingCollection = db.collection("bookings");

//client theke database e jabe
app.post("/add-destination", async (req, res) => {
  try {
    const { name, country, category, price, duration, imageUrl, description } =
      req.body;

    if (
      !name?.trim() ||
      !country?.trim() ||
      !category?.trim() ||
      !duration?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).send({ error: "Please fill the required fields" });
    }

    //Price Type check Must
    const priceNumber = Number(price);
    if (!price || Number.isNaN(priceNumber) || priceNumber <= 0) {
      return res.status(400).send({ error: "Price must be a valid number" });
    }

    //Description Check
    if (description.trim().length > 500) {
      return res.status(400).send({ error: "Description is too long" });
    }

    const result = await destinationCollection.insertOne({
      name: name.trim(),
      country: country.trim(),
      category,
      price: priceNumber,
      duration: duration.trim(),
      imageUrl: imageUrl?.trim() || "",
      description: description.trim(),
    });

    res.send(result);
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

app.get("/destinations", async (req, res) => {
  const result = await destinationCollection.find({}).toArray();
  res.send(result);
});

//Single ekta datar details er jnno
app.get("/destination/:id", async (req, res) => {
  const { id } = req.params;
  const result = await destinationCollection.findOne({
    _id: new ObjectId(id),
  });
  res.send(result);
});

//Data edit Korar jnno
app.patch("/destination/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const result = await destinationCollection.updateOne(
    {
      _id: new ObjectId(id),
    },
    {
      $set: updatedData,
    },
  );
  res.status(200).send(result);
});

//Delete er jnno:
app.delete("/destination/:id", async (req, res) => {
  const { id } = req.params;
  const result = await destinationCollection.deleteOne({
    _id: new ObjectId(id),
  });
  res.send(result);
});

//Bookings
app.post("/bookings", async (req, res) => {
  try {
    const data = req.body;
    const result = await bookingCollection.insertOne(data);

    res.status(201).send(result);
  } catch (err) {
    res.status(500).send({
      message: "Failed to create booking",
      error: err.message,
    });
  }
});

app.get("/my-bookings/:email", async (req, res) => {
  const { email } = req.params;
  const result = await bookingCollection.find({ email: email }).toArray();
  res.send(result);
});

app.get("/", (req, res) => {
  res.send({ msg: "Server is running fine!" });
});
app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});
