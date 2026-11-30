import "server-only";

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;
const DUMMY_HASH = bcrypt.hashSync("timing-safe-dummy", SALT_ROUNDS);

export const hashPassword = (password: string) =>
  bcrypt.hash(password, SALT_ROUNDS);

export const verifyPassword = async (
  password: string,
  hash: string | null | undefined,
) => {
  const isValid = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return Boolean(hash) && isValid;
};
