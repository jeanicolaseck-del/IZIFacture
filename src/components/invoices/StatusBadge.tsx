import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { STATUS_LABELS } from "@/lib/invoice";
import type { EffectiveInvoiceStatus } from "@/types";

const statusVariantMap: Record<EffectiveInvoiceStatus, BadgeVariant> = {
  paid: "paid",
  sent: "sent",
  draft: "draft",
  overdue: "overdue",
  cancelled: "cancelled",
};

export function StatusBadge({
  status,
  className,
}: {
  status: EffectiveInvoiceStatus;
  className?: string;
}) {
  return (
    <Badge variant={statusVariantMap[status]} className={className}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
