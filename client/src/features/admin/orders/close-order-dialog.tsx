"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminOrder } from "@/types/admin";

export type ClosingOrder = { order: AdminOrder; kind: "reject_rx" | "cancel" };

/** Cancelling an order (or rejecting its prescription) always records a reason. */
export function CloseOrderDialog({
  target,
  isAr,
  onClose,
  onClosed,
}: {
  target: ClosingOrder | null;
  isAr: boolean;
  onClose: () => void;
  onClosed?: () => void;
}) {
  const { updateOrderStatus } = useAdmin();
  const [reason, setReason] = React.useState("");
  const [previous, setPrevious] = React.useState(target);

  if (target !== previous) {
    setPrevious(target);
    setReason("");
  }

  const confirm = () => {
    if (!target) return;
    const value = reason.trim();
    if (value.length < 5) {
      toast.error(isAr ? "اكتب سبب واضح (5 حروف على الأقل)" : "Give a reason of at least 5 characters");
      return;
    }
    updateOrderStatus(target.order.id, "cancelled", value);
    onClose();
    onClosed?.();
    toast.success(
      target.kind === "reject_rx"
        ? isAr ? "تم رفض الوصفة وإلغاء الطلب" : "Prescription rejected, order cancelled"
        : isAr ? "تم إلغاء الطلب" : "Order cancelled",
    );
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {target?.kind === "reject_rx" ? (isAr ? "رفض الوصفة" : "Reject Prescription") : isAr ? "إلغاء الطلب" : "Cancel Order"}
          </DialogTitle>
          <DialogDescription className="font-mono">#{target?.order.orderNumber}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="close-reason">{isAr ? "سبب الرفض أو الإلغاء" : "Reason for rejection or cancellation"}</Label>
          <Textarea id="close-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{isAr ? "رجوع" : "Back"}</Button>
          <Button variant="destructive" onClick={confirm}>{isAr ? "تأكيد" : "Confirm"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
