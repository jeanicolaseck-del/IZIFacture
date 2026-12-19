import { describe, expect, it } from "vitest";
import { computeTotals, getEffectiveStatus } from "@/lib/invoice";

describe("invoice calculations and statuses", () => {
  it("computes the canonical 3-line invoice with 18% VAT accurately", () => {
    const result = computeTotals({
      items: [
        { quantity: 2, unitPrice: 75000 },
        { quantity: 1, unitPrice: 100000 },
        { quantity: 0.5, unitPrice: 40000 },
      ],
      vatRate: 18,
    });

    expect(result.lineTotals).toEqual([150000, 100000, 20000]);
    expect(result.subtotal).toBe(270000);
    expect(result.discountAmount).toBe(0);
    expect(result.taxableBase).toBe(270000);
    expect(result.taxAmount).toBe(48600);
    expect(result.total).toBe(318600);
    expect(result.balanceDue).toBe(318600);
  });

  it("handles percentage and fixed amount discounts and partial payments", () => {
    const pctResult = computeTotals({
      items: [{ quantity: 1, unitPrice: 200000 }],
      discountType: "percent",
      discountValue: 10,
      vatRate: 18,
      amountPaid: 100000,
    });

    expect(pctResult.discountAmount).toBe(20000);
    expect(pctResult.taxableBase).toBe(180000);
    expect(pctResult.taxAmount).toBe(32400);
    expect(pctResult.total).toBe(212400);
    expect(pctResult.balanceDue).toBe(112400);

    const exemptResult = computeTotals({
      items: [{ quantity: 1, unitPrice: 150000 }],
      discountType: "amount",
      discountValue: 200000, // clamped to subtotal
      vatExempt: true,
    });

    expect(exemptResult.discountAmount).toBe(150000);
    expect(exemptResult.taxAmount).toBe(0);
    expect(exemptResult.total).toBe(0);
  });

  it("derives overdue status only for sent invoices past due date", () => {
    expect(getEffectiveStatus("sent", "2026-12-01", "2026-12-14")).toBe("overdue");
    expect(getEffectiveStatus("sent", "2026-12-14", "2026-12-14")).toBe("sent");
    expect(getEffectiveStatus("sent", "2026-12-20", "2026-12-14")).toBe("sent");
    expect(getEffectiveStatus("paid", "2026-12-01", "2026-12-14")).toBe("paid");
    expect(getEffectiveStatus("draft", "2026-12-01", "2026-12-14")).toBe("draft");
    expect(getEffectiveStatus("cancelled", "2026-12-01", "2026-12-14")).toBe("cancelled");
  });
});
