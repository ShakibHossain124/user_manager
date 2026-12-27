import { randomBytes } from "crypto";

export function getUniqIdValue() {
  return randomBytes(32).toString("hex");
}
