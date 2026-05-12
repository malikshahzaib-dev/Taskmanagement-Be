import jwt, { JwtPayload } from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import User from "../models/userModel";

interface UserI extends Request {
  user?: any;
}

const authMiddleware = async (
  req: UserI,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ message: "Authentication required. Please log in first." });
  }

  const token = authHeader.split(" ")[1];

  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
  } catch (err) {
    return res.status(401).send({ message: "Token is invalid or expired" });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(404).send({ message: "User not found" });
  }

  req.user = user;
  next();
};

export default authMiddleware;