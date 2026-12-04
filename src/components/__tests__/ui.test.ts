import { describe, expect, it } from "vitest";
import { fmtInput, toNumber } from "../ui";

describe("fmtInput", () => {
  it.each([
    ["2400000", "2,400,000"],
    ["2,400,000", "2,400,000"],
    ["2.5", "2.5"],
    ["-1500.75", "-1,500.75"],
    ["0.0001", "0.0001"],
    ["", ""],
    ["abc", "abc"],
  ])("%j → %j", (input, expected) => {
    expect(fmtInput(input)).toBe(expected);
  });

  it("round-trips through toNumber", () => {
    expect(toNumber(fmtInput("12345678.9"))).toBe(12345678.9);
  });
});
