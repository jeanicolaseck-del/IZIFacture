import { describe, expect, it } from "vitest";
import { addPaymentTermDays, formatDateFR, getDaysOverdue } from "@/lib/dates";

describe("dates helpers", () => {
  it("formats ISO dates as jj/mm/aaaa without timezone drift", () => {
    expect(formatDateFR("2026-12-14")).toBe("14/12/2026");
    expect(formatDateFR("2026-01-05")).toBe("05/01/2026");
    expect(formatDateFR("invalid")).toBe("—");
  });

  it("adds payment terms accurately", () => {
    expect(addPaymentTermDays("2026-12-01", 0)).toBe("2026-12-01");
    expect(addPaymentTermDays("2026-12-01", 15)).toBe("2026-12-16");
    expect(addPaymentTermDays("2026-12-15", 30)).toBe("2027-01-14");
  });

  it("calculates days overdue relative to reference date", () => {
    expect(getDaysOverdue("2026-12-10", "2026-12-14")).toBe(4);
    expect(getDaysOverdue("2026-12-14", "2026-12-14")).toBe(0);
    expect(getDaysOverdue("2026-12-20", "2026-12-14")).toBe(0);
  });
});
