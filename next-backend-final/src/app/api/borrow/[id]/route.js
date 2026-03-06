import { NextResponse } from "next/server";
import { getClientPromise } from "../../../../lib/mongodb";
import { ObjectId } from "mongodb";
import { verifyToken } from "../../../../lib/auth";
import corsHeaders from "../../../../lib/cors";

// Valid status transitions for borrowing requests
const VALID_STATUSES = ["INIT", "CLOSE-NO-AVAILABLE-BOOK", "ACCEPTED", "CANCEL-ADMIN", "CANCEL-USER"];

/**
 * Handle CORS Preflight requests
 */
export async function OPTIONS(req) {
  return NextResponse.json({}, { headers: corsHeaders });
}

/**
 * PATCH: Update borrow request status
 * Requirement: 10 (Admin can update book request status)
 */
export async function PATCH(req, { params }) {
  try {
    // 1. Verify Authorization (Requirement 7)
    const user = verifyToken(req);

    // 2. Check if user is ADMIN (Requirement 2 - enforced at API level)
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "Forbidden" },
        { status: 403, headers: corsHeaders }
      );
    }

    const { id } = params;
    const body = await req.json();

    // 3. Validate status field
    if (!body.status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400, headers: corsHeaders }
      );
    }

    // 4. Validate status value (Requirement 5 - status transitions)
    if (!VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
        { status: 400, headers: corsHeaders }
      );
    }

    // 5. Connect to Database
    const client = await getClientPromise();
    const db = client.db("wad-01");

    // 6. Update the borrowing request status
    const result = await db.collection("borrowing_requests").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: body.status,
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { message: "Request status updated successfully" },
      { headers: corsHeaders }
    );
  } catch (error) {
    const status = error.message === "401" ? 401 : error.message === "403" ? 403 : 500;
    return NextResponse.json(
      { message: error.message },
      { status, headers: corsHeaders }
    );
  }
}
