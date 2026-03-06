import { NextResponse } from "next/server";
import { getClientPromise } from "../../../../lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "../../../../lib/auth";
import corsHeaders from "../../../../lib/cors";

/**
 * Handle CORS Preflight requests
 */
export async function OPTIONS(req) {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * GET: Retrieve a single book by ID
 * Requirement: 1 (Read) & 3 (Soft Delete Visibility)
 */
export async function GET(req, { params }) {
  try {
    // 1. Verify Authentication
    const user = verifyToken(req);
    const { id } = params;

    // 2. Connect to Database
    const client = await getClientPromise();
    const db = client.db("wad-01");
    
    // 3. Find Book by ObjectId
    const book = await db.collection("books").findOne({ _id: new ObjectId(id) });

    if (!book) {
      return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
    }

    // 4. Soft Delete Rule: Normal users must not see deleted books (Requirement 3)
    if (book.status === "DELETED" && user.role !== "ADMIN") {
      return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
    }

    return NextResponse.json(book, { headers: corsHeaders });
  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}

/**
 * PATCH: Update an existing book
 * Requirement: 2 (Admin Only) & 1 (Update)
 */
export async function PATCH(req, { params }) {
  try {
    // 1. Verify Authorization
    const user = verifyToken(req);
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
    }

    const { id } = params;
    const body = await req.json();
    
    // Clean update data (ensure we don't accidentally update the _id)
    const updateData = { ...body };
    delete updateData._id;

    const client = await getClientPromise();
    const db = client.db("wad-01");

    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
    }

    return NextResponse.json({ message: "Book updated successfully" }, { headers: corsHeaders });
  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}

/**
 * DELETE: Soft Delete a book
 * Requirement: 2 (Admin Only), 1 (Delete), & 3 (Soft Delete)
 */
export async function DELETE(req, { params }) {
  try {
    // 1. Verify Authorization
    const user = verifyToken(req);
    if (user.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403, headers: corsHeaders });
    }

    const { id } = params;
    const client = await getClientPromise();
    const db = client.db("wad-01");

    // 2. CRITICAL: Use Update to set status to "DELETED" instead of remove (Requirement 3)
    const result = await db.collection("books").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: "DELETED" } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ message: "Book not found" }, { status: 404, headers: corsHeaders });
    }

    return NextResponse.json({ message: "Book soft-deleted successfully" }, { headers: corsHeaders });
  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}