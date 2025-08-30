import bcrypt from "bcryptjs";
import {
  createUser,
  findUserByEmail,
  findUserByToken,
  verifyUser,
} from "../models/userModel.js";
import { generateVerificationToken } from "../utils/tokenUtils.js";
import { sendVerificationEmail } from "../services/emailService.js";

export const register = async (req, res) => {
  try {
    const { email, password } = req.body;
    const existing = await findUserByEmail(email);
    if (existing)
      return res.status(400).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const token = generateVerificationToken();

    const user = await createUser(email, hash, token);
    await sendVerificationEmail(email, token);

    res
      .status(201)
      .json({ message: "User registered. Check email for verification link." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const user = await findUserByToken(token);
    if (!user) return res.status(400).json({ message: "Invalid token" });

    await verifyUser(user.id);
    res.json({ message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });
    if (!user.is_verified)
      return res.status(403).json({ message: "Email not verified" });

    res.json({ message: "Login successful" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
