import corsHeaders from "../../../../lib/cors";
import { getClientPromise } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import { verifyToken } from "../../../../lib/auth"; // Import your auth helper
import { ObjectId } from "mongodb";

export async function GET(req) {
  try {
    // 1. Authenticate the user first (Requirement 1)
    const decodedUser = verifyToken(req);

    const client = await getClientPromise();
    const db = client.db("wad-01");
    
    // 2. Fetch profile using the ID from the token
    const profile = await db.collection("user").findOne(
      { _id: new ObjectId(decodedUser.id) },
      { projection: { password: 0 } } // Don't send the password back!
    );

    return NextResponse.json(profile, { headers: corsHeaders });
  } catch (error) {
    const status = error.message === "401" ? 401 : 500;
    return NextResponse.json({ message: "Unauthorized" }, { status, headers: corsHeaders });
  }
}