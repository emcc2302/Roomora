import { verifyToken } from "@clerk/express";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {

    let { userId } = req.auth();

    if (!userId) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        if (token && token !== "null" && token !== "undefined") {
          try {
            const payload = await verifyToken(token, {
              secretKey: process.env.CLERK_SECRET_KEY,
              clockSkewInMs: 60000,
            });
            userId = payload?.sub;
          } catch (verifyErr) {
            console.log("CLERK TOKEN VERIFY ERROR:", verifyErr.message);
          }
        }
      }
    }

    if (!userId) {
      return res.status(401).json({
        success:false,
        message:"Unauthorized"
      });
    }

    const user = await User.findById(userId);

    // If user exists attach it
    if(user){
      req.user = user;
    }
    // If not, still attach the id so controller can create user
    else{
      req.user = { _id: userId };
    }

    next();

  } catch (error) {

    console.log("AUTH MIDDLEWARE ERROR:", error);

    res.status(500).json({
      success:false,
      message:error.message
    });

  }
};