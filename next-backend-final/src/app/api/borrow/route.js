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
 * GET: List existing borrowing requests
 * Requirement: 10 (Admin visibility) & 11 (Appropriate services)
 */
export async function GET(req) {
  try {
    // 1. Verify Authentication (Requirement 7)
    const user = verifyToken(req);

    // 2. Connect to Database
    const client = await getClientPromise();
    const db = client.db("wad-01");
    const collection = db.collection("borrowing_requests");

    // 3. Build Query:
    // ADMIN sees all requests, USER only sees their own (Requirement 7)
    let query = {};
    if (user.role !== "ADMIN") {
      query.userId = user.id;
    }

    const requests = await collection.find(query).toArray();
    return NextResponse.json(requests, { headers: corsHeaders });

  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}

/**
 * POST: Create a new borrowing request
 * Requirement: 9 (User can create a request)
 */
export async function POST(req) {
  try {
    // 1. Verify Authentication
    const user = verifyToken(req);

    // 2. Parse Request Body
    const body = await req.json();
    if (!body.targetDate || !body.bookId) {
      return NextResponse.json({ message: "Target date and book ID are required" }, { status: 400, headers: corsHeaders });
    }

    // 3. Connect to Database
    const client = await getClientPromise();
    const db = client.db("wad-01");

    // 4. Create Request Object (Requirement 5)
    const newRequest = {
      userId: user.id,               // Requirement: User ID [cite: 98]
      bookId: body.bookId,           // Which book is being borrowed
      createdAt: new Date(),         // Requirement: Created At [cite: 99]
      targetDate: new Date(body.targetDate), // Requirement: Target Date [cite: 100]
      status: "INIT",                // Requirement: Initial status must be INIT [cite: 101, 104]
    };

    const result = await db.collection("borrowing_requests").insertOne(newRequest);

    return NextResponse.json(
      { _id: result.insertedId, ...newRequest },
      { status: 201, headers: corsHeaders }
    );

  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json({ message: error.message }, { status, headers: corsHeaders });
  }
}