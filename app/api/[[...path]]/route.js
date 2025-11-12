import { MongoClient } from "mongodb";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const uri =
  process.env.MONGO_URL ||
  process.env.MONGODB_URI ||
  process.env.MONGO_URI;

let client;
let db;

// ---- MOCK DATABASE FALLBACK ----
function createMockDB() {
  const collections = new Map();

  function getCollection(name) {
    if (!collections.has(name)) collections.set(name, []);
    const arr = collections.get(name);

    return {
      async countDocuments() {
        return arr.length;
      },
      async insertMany(docs) {
        for (const d of docs) arr.push(d);
        return { insertedCount: docs.length };
      },
      find(query = {}) {
        return {
          toArray: async () => [...arr],
        };
      },
      async findOne(filter = {}) {
        if (filter.id) return arr.find((it) => it.id === filter.id) || null;
        return arr.find((it) =>
          Object.keys(filter).every((k) => it[k] === filter[k])
        );
      },
      async updateOne(filter = {}, update = {}, options = {}) {
        const idx = arr.findIndex((it) =>
          Object.keys(filter).every((k) => it[k] === filter[k])
        );
        if (idx === -1) {
          if (options.upsert) {
            const doc = { ...(update.$set || {}) };
            if (!doc.id)
              doc.id = `mock-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;
            arr.push(doc);
            return { upsertedCount: 1 };
          }
          return { matchedCount: 0 };
        }

        if (update.$set) {
          arr[idx] = { ...arr[idx], ...update.$set };
        }

        return { matchedCount: 1, modifiedCount: 1 };
      },
      async deleteOne(filter = {}) {
        const idx = arr.findIndex((it) =>
          Object.keys(filter).every((k) => it[k] === filter[k])
        );
        if (idx !== -1) {
          arr.splice(idx, 1);
          return { deletedCount: 1 };
        }
        return { deletedCount: 0 };
      },
    };
  }

  return { collection: getCollection };
}

async function connectDB() {
  if (!uri) {
    if (!db) db = createMockDB();
    return db;
  }

  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(process.env.DB_NAME || "advaya_fashion_v2");
  }
  return db;
}

// ---- ADMIN AUTH CONFIG ----
const ADMIN_EMAIL = "admin@advaya.com";
const ADMIN_PASSWORD = "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey123";

// ---- HELPER: verify token ----
function verifyAdmin(request) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.email === ADMIN_EMAIL ? decoded : null;
  } catch (e) {
    return null;
  }
}

// ---- MOCK DATA INIT ----
async function initializeMockData() {
  const database = await connectDB();
  const products = database.collection("products");
  const count = await products.countDocuments();
  if (count > 0) return;

  await products.insertMany([
    {
      id: "p-boys-001",
      name: "Classic Boys Tee - Navy",
      slug: "classic-boys-tee-navy",
      ageGroup: "boys",
      category: "T-Shirts",
      price: 699,
      stock: 42,
      description: "Premium cotton t-shirt perfect for everyday wear.",
      images: ["https://images.unsplash.com/photo-1627027478862-94db339b2fd7"],
    },
    {
      id: "p-kids-001",
      name: "Kids Graphic Tee - Dino",
      slug: "kids-graphic-tee-dino",
      ageGroup: "kids",
      category: "T-Shirts",
      price: 499,
      stock: 60,
      description: "Fun graphic tee for little ones.",
      images: ["https://images.pexels.com/photos/1620760/pexels-photo-1620760.jpeg"],
    },
  ]);
  console.log("✅ Mock data initialized");
}
initializeMockData();

// ========================================================
//                    ROUTES
// ========================================================

// 🧾 PUBLIC GETS
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace("/api/", "");
    const database = await connectDB();

    // GET /api/products
    if (path === "products") {
      const products = database.collection("products");
      const result = await products.find({}).toArray();
      return NextResponse.json(result);
    }

    // GET /api/products/:id
    if (path.startsWith("products/")) {
      const id = path.replace("products/", "");
      const products = database.collection("products");
      const product = await products.findOne({ id });
      if (!product)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json(product);
    }

    // GET /api/admin/products (protected)
    if (path === "admin/products") {
      const admin = verifyAdmin(request);
      if (!admin)
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      const products = database.collection("products");
      const result = await products.find({}).toArray();
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 🧩 POST routes
export async function POST(request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace("/api/", "");
    const database = await connectDB();
    const body = await request.json();

    // POST /api/admin/login → returns JWT
    if (path === "admin/login") {
      const { email, password } = body;
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: "2h" });
        return NextResponse.json({
          success: true,
          token,
          user: { email, name: "Admin" },
        });
      }
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // POST /api/admin/products (protected)
    if (path === "admin/products") {
      const admin = verifyAdmin(request);
      if (!admin)
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

      const products = database.collection("products");
      const newProduct = {
        id: `p-${Date.now()}`,
        ...body,
        createdAt: new Date(),
      };
      await products.insertOne(newProduct);
      return NextResponse.json(newProduct);
    }

    // POST /api/orders (public)
    if (path === "orders") {
      const orders = database.collection("orders");
      const products = database.collection("products");
      const order = {
        id: `order-${Date.now()}`,
        ...body,
        createdAt: new Date(),
        orderStatus: "placed",
      };
      for (const item of body.items || []) {
        await products.updateOne(
          { id: item.productId },
          { $inc: { stock: -item.quantity } }
        );
      }
      await orders.insertOne(order);
      return NextResponse.json(order);
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 🧩 PUT routes (update product)
export async function PUT(request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace("/api/", "");
    const database = await connectDB();
    const body = await request.json();

    if (path.startsWith("admin/products/")) {
      const admin = verifyAdmin(request);
      if (!admin)
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

      const id = path.replace("admin/products/", "");
      const products = database.collection("products");
      await products.updateOne(
        { id },
        { $set: { ...body, updatedAt: new Date() } }
      );
      const updated = await products.findOne({ id });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("PUT Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 🧩 DELETE routes (delete product)
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace("/api/", "");
    const database = await connectDB();

    if (path.startsWith("admin/products/")) {
      const admin = verifyAdmin(request);
      if (!admin)
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

      const id = path.replace("admin/products/", "");
      const products = database.collection("products");
      await products.deleteOne({ id });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("DELETE Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
