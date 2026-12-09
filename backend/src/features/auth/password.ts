import bcrypt from "bcrypt";

const workFactor = 12;

export function hashPassword(password: string | Buffer) {
  return bcrypt.hash(password, workFactor);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
