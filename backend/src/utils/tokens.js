import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import {
  ACCESS_TOKEN_TTL_MIN,
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  REFRESH_TOKEN_TTL_DAYS,
} from "../config.js";
import { q } from "../db/pool.js";

export const signAccessToken = (user) => {
  const payload = { sub: user.id, email: user.email };
  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: `${ACCESS_TOKEN_TTL_MIN}m`,
  });
};

export const issueRefreshToken = async (userId) => {
  const token = uuid();
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000
  );
  await q(
    "INSERT INTO refresh_tokens(token, user_id, expires_at) VALUES($1,$2,$3)",
    [token, userId, expiresAt]
  );
  const jwtToken = jwt.sign({ tid: token, sub: userId }, JWT_REFRESH_SECRET, {
    expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d`,
  });
  return { dbToken: token, jwtToken, expiresAt };
};

export const rotateRefreshToken = async (oldTid) => {
  const { rows } = await q(
    "SELECT * FROM refresh_tokens WHERE token=$1 AND revoked_at IS NULL",
    [oldTid]
  );
  const existing = rows[0];
  if (!existing) return null;
  const newTid = uuid();
  const expiresAt = new Date(existing.expires_at);
  await q(
    "UPDATE refresh_tokens SET revoked_at=now(), replaced_by=$1 WHERE token=$2",
    [newTid, oldTid]
  );
  await q(
    "INSERT INTO refresh_tokens(token, user_id, expires_at) VALUES($1,$2,$3)",
    [newTid, existing.user_id, expiresAt]
  );
  return jwt.sign({ tid: newTid, sub: existing.user_id }, JWT_REFRESH_SECRET, {
    expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d`,
  });
};
