import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { users, publicUser } from "../store.js";
const router = Router();
router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").toLowerCase();
  const u = users.find((x) => x.email === email);
  if (!u || !(await bcrypt.compare(req.body.password || "", u.passwordHash)))
    return res.status(401).json({ message: "Invalid email or password" });
  const token = jwt.sign({ sub: u._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
  res.json({ token, user: publicUser(u) });
});
export default router;
