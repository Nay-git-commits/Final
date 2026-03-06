import { NextResponse } from "next/server";
import { getClientPromise } from "../../../lib/mongodb";
import { verifyToken } from "../../../lib/auth";
import corsHeaders from "../../../lib/cors";

/**
 * Handle CORS Preflight requests
 */
export async function OPTIONS(req) {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * GET: List all books with Search and Soft-Delete logic
 * Requirement: 4 (Filter/Search) & 3 (Soft Delete)
 */
export async function GET(req) {
  try {
    // 1. Verify Authentication (Requirement 7)
    const user = verifyToken(req);

    // 2. Extract query parameters for Search (Requirement 4)
    const { searchParams } = new URL(req.url);
    const title = searchParams.get("title");
    const author = searchParams.get("author");

    // 3. Connect to Database
    const client = await getClientPromise();
    const db = client.db("wad-01");
    const collection = db.collection("books");

    // 4. Build Query
    let query = {};
    if (title) query.title = { $regex: title, $options: "i" }; // Case-insensitive search
    if (author) query.author = { $regex: author, $options: "i" };

    // Soft Delete Check: Only Admins can see "DELETED" books.
    // Regular users only see books where status is NOT "DELETED" (Requirement 3)
    if (user.role !== "ADMIN") {
      query.status = { $ne: "DELETED" };
    }

    const books = await collection.find(query).toArray();
    return NextResponse.json(books, { headers: corsHeaders });

  } catch (error) {
    // Handling 401 and 403 errors (Requirement 8)
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}

/**
 * POST: Create a new book
 * Requirement: 2 (Admin Only) & 1 (Create)
 */
export async function POST(req) {
  try {
    // 1. Verify Authorization (Requirement 7)
    const user = verifyToken(req);

    // 2. Check if user is ADMIN (Requirement 2)
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
    }

    // 3. Parse Request Body
    const body = await req.json();
    if (!body.title || !body.author) {
        return NextResponse.json({ message: "Missing required fields" }, { status: 400, headers: corsHeaders });
    }

    // 4. Connect and Insert
    const client = await getClientPromise();
    const db = client.db("wad-01");
    
    const newBook = {
      title: body.title,
      author: body.author,
      quantity: Number(body.quantity || 0),
      location: body.location || "N/A",
      status: "ACTIVE", // Set initial status as ACTIVE (Requirement 3)
      createdAt: new Date()
    };

    const result = await db.collection("books").insertOne(newBook);
    
    return NextResponse.json(
      { _id: result.insertedId, ...newBook }, 
      { status: 201, headers: corsHeaders }
    );

  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}