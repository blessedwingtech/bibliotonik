import { hash, verify } from "@node-rs/argon2";

// Secure Argon2id configuration (OWASP recommended parameters)
const ARGON2_OPTIONS = {
  memoryCost: 65536, // 64 MB
  timeCost: 3, // 3 iterations
  parallelism: 4, // 4 threads
  outputLen: 32,
};

/**
 * Hash a plain password using Argon2id.
 */
export async function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS);
}

/**
 * Verify a plain password against an Argon2id hash.
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  try {
    return await verify(hashedPassword, password);
  } catch (err) {
    return false;
  }
}
