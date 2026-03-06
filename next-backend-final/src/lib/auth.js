// TODO: Students must implement authentication and role-based access control here.
// Remove this stub and implement JWT verification and role checking as required in the exam.
// Inside lib/auth.js
import jwt from 'jsonwebtoken';

export const verifyToken = (req) => {
  const token = req.cookies.get("token")?.value; // Get from cookie if using Next.js Server Actions/Routes
  // OR get from headers if the frontend sends it there
  const authHeader = req.headers.get('authorization');
  const headerToken = authHeader?.split(' ')[1];

  const finalToken = token || headerToken;

  if (!finalToken) throw new Error('401');

  try {
    return jwt.verify(finalToken, process.env.JWT_SECRET); 
  } catch (err) {
    throw new Error('401');
  }
};