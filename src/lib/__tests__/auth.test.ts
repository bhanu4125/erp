import { describe, expect, it } from "vitest";
import { createToken, hashPassword, verifyPassword, verifyToken } from "../auth";
import { DEMO_STUDENT } from "../types";

const user = {
  id: "student-1",
  rollNumber: DEMO_STUDENT.rollNumber,
  name: DEMO_STUDENT.name,
  email: DEMO_STUDENT.email,
};

describe("password hashing", () => {
  it("hashes deterministically and verifies", () => {
    const hash = hashPassword("vvit1234");
    expect(hash).toHaveLength(64);
    expect(verifyPassword("vvit1234", hash)).toBe(true);
    expect(verifyPassword("wrong-pass", hash)).toBe(false);
  });
});

describe("session tokens", () => {
  it("round-trips a signed token", () => {
    const token = createToken(user);
    expect(verifyToken(token)).toEqual(user);
  });

  it("rejects tampered tokens", () => {
    const token = createToken(user);
    expect(verifyToken(`${token}tampered`)).toBeNull();
    expect(verifyToken("not.a.token")).toBeNull();
    expect(verifyToken(undefined)).toBeNull();
    expect(verifyToken(null)).toBeNull();
  });
});
