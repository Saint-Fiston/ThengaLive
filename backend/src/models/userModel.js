import pool from "../config/db.js";

export const createUser = async (email, passwordHash, token) => {
  const query = `INSERT INTO users (email, password, verification_token)
VALUES ($1, $2, $3) RETURNING *;`;
  const values = [email, passwordHash, token];
  const result = await pool.query(query, values);
  return result.rows[0];
};

export const findUserByEmail = async (email) => {
  const result = await pool.query("SELECT * FROM users WHERE email=$1;", [
    email,
  ]);
  return result.rows[0];
};

export const findUserByToken = async (token) => {
  const result = await pool.query(
    "SELECT * FROM users WHERE verification_token=$1;",
    [token]
  );
  return result.rows[0];
};

export const verifyUser = async (id) => {
  await pool.query(
    "UPDATE users SET is_verified=true, verification_token=NULL WHERE id=$1;",
    [id]
  );
};
