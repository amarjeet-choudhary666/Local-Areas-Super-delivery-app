// Runtime validation coverage for customer account registration.
import { describe, expect, it } from "vitest";
import { isValidRegistrationName, isValidRegistrationPassword } from "./registrationValidation";

describe("customer registration validation", () => {
  it("requires a non-blank name with at least two characters", () => {
    expect(isValidRegistrationName(" A ")).toBe(false);
    expect(isValidRegistrationName("  ")).toBe(false);
    expect(isValidRegistrationName(" Ada ")).toBe(true);
  });

  it("accepts passwords that satisfy the server's length and character requirements", () => {
    expect(isValidRegistrationPassword("FreshBasket7")).toBe(true);
  });

  it("rejects passwords that are too short or miss a required character class", () => {
    expect(isValidRegistrationPassword("Fresh7")).toBe(false);
    expect(isValidRegistrationPassword("freshbasket7")).toBe(false);
    expect(isValidRegistrationPassword("FreshBasket")).toBe(false);
  });
});
