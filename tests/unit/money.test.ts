import { describe, expect, it } from "vitest";
import {
  computeLineTotal,
  formatAmount,
  formatFCFA,
  formatFCFAPlain,
} from "@/lib/money";

describe("money helpers", () => {
  it("formats integer amounts with fr-FR spacing with and without FCFA", () => {
    expect(formatAmount(0)).toBe("0");
    expect(formatAmount(1350000)).toBe("1\u00A0350\u00A0000");
    expect(formatFCFA(0)).toBe("0\u00A0FCFA");
    expect(formatFCFA(250000)).toBe("250\u00A0000\u00A0FCFA");
    expect(formatFCFA(1250000)).toBe("1\u00A0250\u00A0000\u00A0FCFA");
    expect(formatFCFAPlain(250000)).toBe("250 000 FCFA");
  });

  it("rounds non-integer inputs safely to FCFA integers", () => {
    expect(formatFCFA(250000.6)).toBe("250\u00A0001\u00A0FCFA");
  });

  it("computes line totals with decimal quantities rounded to integer FCFA", () => {
    expect(computeLineTotal(2, 75000)).toBe(150000);
    expect(computeLineTotal(0.5, 40000)).toBe(20000);
    expect(computeLineTotal(1.5, 33333)).toBe(50000); // 49999.5 -> 50000
    expect(computeLineTotal(-1, 10000)).toBe(0);
  });
});
