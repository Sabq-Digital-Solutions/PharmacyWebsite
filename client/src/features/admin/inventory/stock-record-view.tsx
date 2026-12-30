"use client";

import { ArrowLeftRight, Network, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { RecordNotFound } from "@/features/admin/forms/form-page";
import { EmptyNote, KpiCards, Panel, RecordHeader, RecordPage, type Tone } from "@/features/admin/forms/record-parts";
import {
  INITIAL_ADJUSTMENTS,
  INVENTORY_PATH,
  type StockAdjustment,
} from "@/features/admin/inventory/inventory-shared";
import { Link } from "@/i18n/navigation";
import type { AdminInventoryRecord, AdminTransferStatus } from "@/types/admin";

const BACK_PATH = `${INVENTORY_PATH}?tab=stock`;
// Same demo "today" / near-expiry window the inventory screen uses.
const TODAY = "2026-12-27";
const SOON = "2027-02-15";

const TRANSFER_STATUS: Record<AdminTransferStatus, [string, string]> = {
  draft: ["مسودة", "Draft"],
  pending_approval: ["بانتظار الموافقة", "Pending approval"],
  approved: ["معتمد", "Approved"],
  in_transit: ["قيد النقل", "In transit"],
  received: ["تم الاستلام", "Received"],
  rejected: ["مرفوض", "Rejected"],
};

const sum = (records: AdminInventoryRecord[], pick: (record: AdminInventoryRecord) => number) =>
  records.reduce((total, record) => total + pick(record), 0);

function level(records: AdminInventoryRecord[]): { tone: Tone; ar: string; en: string } {
  const available = sum(records, (r) => r.availableQty);
  if (!records.length) return { tone: "outline", ar: "غير مسجل", en: "Not stocked" };
  if (available === 0) return { tone: "destructive", ar: "نفد المخزون", en: "Out of stock" };
  if (available < records[0].minThreshold) return { tone: "warning", ar: "منخفض المخزون", en: "Low stock" };
  if (sum(records, (r) => r.inTransferQty) > 0) return { tone: "info", ar: "قيد التحويل", en: "In transfer" };
  return { tone: "success", ar: "متوفر", en: "In stock" };
}

export function AdminStockRecordView({ recordId }: { recordId: string }) {
  const isAr = useLocale() === "ar";
  const distribution = useSearchParams().get("view") === "distribution";
  const { inventory } = useAdmin();
  const record = inventory.find((item) => item.id === recordId);
  if (!record) return <RecordNotFound back={{ href: BACK_PATH, label: isAr ? "أرصدة المخزون" : "Back to stock" }} />;
  return distribution ? <Distribution record={record} /> : <BranchStock record={record} />;
}

function BranchStock({ record }: { record: AdminInventoryRecord }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { inventory, products, transfers, auditLog } = useAdmin();
  const [adjustments] = useAdminState<StockAdjustment[]>("inventory.adjustments", INITIAL_ADJUSTMENTS);

  const batches = inventory.filter((item) => item.productId === record.productId && item.locationId === record.locationId);
  const batchIds = batches.map((item) => item.id);
  const min = record.minThreshold;
  const status = level(batches);
  const sku = products.find((item) => item.id === record.productId)?.sku;

  const moves = [
    ...transfers.flatMap((transfer) => {
      const line = transfer.lines?.find((item) => item.productName === record.productName);
      const sameProduct = line || transfer.productName === record.productName || batchIds.includes(transfer.inventoryId ?? "");
      const incoming = transfer.toLocation === record.locationName;
      const outgoing = transfer.fromLocation === record.locationName;
      if (!sameProduct || (!incoming && !outgoing)) return [];
      const units = line?.units ?? transfer.totalUnits;
      return [{
        id: transfer.reference,
        at: transfer.createdAt,
        type: incoming ? t("تحويل وارد", "Incoming transfer") : t("تحويل صادر", "Outgoing transfer"),
        into: incoming ? units : 0,
        out: outgoing ? units : 0,
        status: TRANSFER_STATUS[transfer.status][isAr ? 0 : 1],
        ref: transfer.reference,
      }];
    }),
    ...adjustments
      .filter((item) => batchIds.includes(item.inventoryId))
      .map((item) => ({
        id: item.reference,
        at: "الآن",
        type: `${t("تسوية", "Adjustment")} — ${item.reason}`,
        into: item.delta > 0 ? item.delta : 0,
        out: item.delta < 0 ? -item.delta : 0,
        status: item.status === "executed" ? t("منفذة", "Posted") : item.status === "draft" ? t("مسودة", "Draft") : t("بانتظار الموافقة", "Pending"),
        ref: item.reference,
      })),
    // Changes posted directly on the record (no adjustment document).
    ...auditLog
      .filter((entry) => batchIds.includes(entry.target) && !adjustments.some((item) => batchIds.includes(item.inventoryId)))
      .map((entry) => ({ id: entry.id, at: entry.timestamp, type: entry.action, into: 0, out: 0, status: entry.actor, ref: "—" })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <RecordPage>
      <RecordHeader
        back={{ href: BACK_PATH, label: t("مخزون الفروع والمركزي", "Branch and central stock") }}
        title={record.productName}
        badges={<Badge variant={status.tone}>{status[isAr ? "ar" : "en"]}</Badge>}
        subtitle={
          <>
            <span>{t("الموقع المحدد", "Location")}: <strong>{record.locationName}</strong></span>
            <span>{t("باركود", "Barcode")}: <bdi className="font-mono">{record.barcode}</bdi></span>
            {sku ? <span>SKU: <bdi className="font-mono">{sku}</bdi></span> : null}
            <span>{t("آخر تحديث", "Updated")}: <bdi>{record.lastMovement}</bdi></span>
          </>
        }
        actions={
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={`${INVENTORY_PATH}/stock/${record.id}?view=distribution`}>
                <Network />
                {t("توزيع المنتج عبر المواقع", "Across locations")}
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href={`${INVENTORY_PATH}/adjustments/new?record=${record.id}`}>
                <SlidersHorizontal />
                {t("تسوية رصيد", "Adjust")}
              </Link>
            </Button>
            {record.isWarehouse ? null : (
              <Button asChild size="sm">
                <Link href={`${INVENTORY_PATH}/transfers/new?product=${record.productId}&to=${record.locationId}`}>
                  <ArrowLeftRight />
                  {t("تحويل من المركزي", "Transfer from warehouse")}
                </Link>
              </Button>
            )}
          </>
        }
      />

      <KpiCards
        className="xl:grid-cols-5"
        items={[
          { label: t("الكمية الفعلية", "Physical"), value: sum(batches, (r) => r.physicalQty), hint: t("وحدة بالموقع", "Units here") },
          { label: t("الكمية المحجوزة", "Reserved"), value: sum(batches, (r) => r.reservedQty), tone: "info", hint: t("لطلبات قيد التجهيز", "For open orders") },
          { label: t("الكمية المتاحة", "Available"), value: sum(batches, (r) => r.availableQty), tone: "success", hint: t("متاح للتخصيص", "Free to allocate") },
          { label: t("قيد التحويل", "In transfer"), value: sum(batches, (r) => r.inTransferQty), tone: "info" },
          { label: t("الحد الأدنى للموقع", "Minimum"), value: min, hint: t("مخصص لكل فرع", "Set per branch") },
        ]}
      />

      <Panel title={t("التشغيلات المسجلة بهذا الموقع", "Batches at this location")}>
        <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
          <TableHeader className="bg-background">
            <TableRow>
              <TableHead>{t("رقم التشغيلة", "Batch")}</TableHead>
              <TableHead>{t("تاريخ الانتهاء", "Expiry")}</TableHead>
              <TableHead>{t("الفعلية", "Physical")}</TableHead>
              <TableHead>{t("المحجوزة", "Reserved")}</TableHead>
              <TableHead>{t("المتاحة", "Available")}</TableHead>
              <TableHead>{t("حالة الصلاحية", "Status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batches.map((batch) => (
              <TableRow key={batch.id}>
                <TableCell className="font-mono text-xs font-semibold">{batch.batchNumber}</TableCell>
                <TableCell className="text-xs"><bdi>{batch.expiryDate}</bdi></TableCell>
                <TableCell className="text-xs">{batch.physicalQty}</TableCell>
                <TableCell className="text-xs">{batch.reservedQty}</TableCell>
                <TableCell className="text-xs">{batch.availableQty}</TableCell>
                <TableCell>
                  <Badge variant={batch.expiryDate < TODAY ? "destructive" : batch.expiryDate < SOON ? "warning" : "success"}>
                    {batch.expiryDate < TODAY ? t("منتهي", "Expired") : batch.expiryDate < SOON ? t("يقترب من الانتهاء", "Expiring") : t("صالح", "Valid")}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Panel
        title={t("أحدث حركات المخزون بالموقع", "Recent movements here")}
        aside={
          <Link href={`${INVENTORY_PATH}?tab=ledger`} className="text-xs font-semibold text-info hover:underline">
            {t("عرض السجل الكامل", "Full ledger")}
          </Link>
        }
      >
        {moves.length ? (
          <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
            <TableHeader className="bg-background">
              <TableRow>
                <TableHead>{t("التاريخ والوقت", "When")}</TableHead>
                <TableHead>{t("نوع الحركة", "Type")}</TableHead>
                <TableHead>{t("وارد", "In")}</TableHead>
                <TableHead>{t("منصرف", "Out")}</TableHead>
                <TableHead>{t("الحالة", "Status")}</TableHead>
                <TableHead>{t("المرجع", "Reference")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {moves.map((move) => (
                <TableRow key={move.id}>
                  <TableCell className="text-xs"><bdi>{move.at}</bdi></TableCell>
                  <TableCell className="text-xs">{move.type}</TableCell>
                  <TableCell className="text-xs font-bold text-success">{move.into ? <bdi>+{move.into}</bdi> : "—"}</TableCell>
                  <TableCell className="text-xs font-bold text-destructive">{move.out || "—"}</TableCell>
                  <TableCell className="text-xs">{move.status}</TableCell>
                  <TableCell className="font-mono text-xs text-info">{move.ref}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="py-4 text-center text-xs text-muted-foreground">{t("لا توجد حركات مسجلة لهذا الصنف.", "No movements recorded.")}</p>
        )}
      </Panel>
    </RecordPage>
  );
}

function Distribution({ record }: { record: AdminInventoryRecord }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { inventory, branches } = useAdmin();
  const all = inventory.filter((item) => item.productId === record.productId);
  const rows = branches.map((branch) => ({ branch, records: all.filter((item) => item.locationId === branch.id) }));
  const central = all.filter((item) => item.isWarehouse);
  const retail = all.filter((item) => !item.isWarehouse);
  const retailCount = branches.filter((branch) => branch.type === "branch").length;

  return (
    <RecordPage>
      <RecordHeader
        back={{ href: `${INVENTORY_PATH}/stock/${record.id}`, label: t("تفاصيل مخزون الفرع", "Branch stock") }}
        title={`${t("توزيع المخزون", "Stock distribution")}: ${record.productName}`}
        subtitle={t(
          "رصيد المخزن المركزي وأرصدة الفروع والكميات قيد النقل، مع حد أدنى مستقل لكل موقع.",
          "Warehouse balance, branch balances and stock in transit, with a minimum per location.",
        )}
        actions={
          <Button asChild size="sm">
            <Link href={`${INVENTORY_PATH}/transfers/new?product=${record.productId}`}>
              <ArrowLeftRight />
              {t("تحويل بين المواقع", "Transfer between locations")}
            </Link>
          </Button>
        }
      />

      <KpiCards
        className="xl:grid-cols-3"
        items={[
          {
            label: t("المخزن المركزي — السويس", "Central warehouse"),
            value: t(`${sum(central, (r) => r.availableQty).toLocaleString("en")} متاح`, `${sum(central, (r) => r.availableQty).toLocaleString("en")} available`),
            hint: t(
              `فعلي: ${sum(central, (r) => r.physicalQty)} • محجوز: ${sum(central, (r) => r.reservedQty)}`,
              `Physical ${sum(central, (r) => r.physicalQty)} • Reserved ${sum(central, (r) => r.reservedQty)}`,
            ),
          },
          {
            label: t(`إجمالي أرصدة الفروع (${retailCount} فروع)`, `All branches (${retailCount})`),
            value: t(`${sum(retail, (r) => r.availableQty).toLocaleString("en")} متاح`, `${sum(retail, (r) => r.availableQty).toLocaleString("en")} available`),
            tone: "success",
            hint: t(
              `فعلي: ${sum(retail, (r) => r.physicalQty)} • محجوز: ${sum(retail, (r) => r.reservedQty)}`,
              `Physical ${sum(retail, (r) => r.physicalQty)} • Reserved ${sum(retail, (r) => r.reservedQty)}`,
            ),
          },
          {
            label: t("المخزون قيد النقل", "In transit"),
            value: t(`${sum(all, (r) => r.inTransferQty)} وحدة`, `${sum(all, (r) => r.inTransferQty)} units`),
            tone: "warning",
            hint: t("غير مضافة لأرصدة الفروع لحين الاستلام", "Not counted until received"),
          },
        ]}
      />

      {all.length ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
            <TableHeader className="bg-background">
              <TableRow>
                <TableHead>{t("الموقع", "Location")}</TableHead>
                <TableHead>{t("النوع", "Type")}</TableHead>
                <TableHead>{t("الفعلية", "Physical")}</TableHead>
                <TableHead>{t("المحجوزة", "Reserved")}</TableHead>
                <TableHead>{t("المتاحة", "Available")}</TableHead>
                <TableHead>{t("الحد الأدنى", "Minimum")}</TableHead>
                <TableHead>{t("قيد النقل", "In transit")}</TableHead>
                <TableHead>{t("الحالة", "Status")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ branch, records }) => {
                const status = level(records);
                return (
                  <TableRow key={branch.id}>
                    <TableCell className="text-xs font-semibold">
                      {records[0] ? (
                        <Link href={`${INVENTORY_PATH}/stock/${records[0].id}`} className="text-info underline">{branch.name}</Link>
                      ) : (
                        branch.name
                      )}
                    </TableCell>
                    <TableCell className="text-xs">{branch.type === "warehouse" ? t("مخزن مركزي", "Warehouse") : t("فرع", "Branch")}</TableCell>
                    <TableCell className="text-xs">{records.length ? sum(records, (r) => r.physicalQty) : "—"}</TableCell>
                    <TableCell className="text-xs">{records.length ? sum(records, (r) => r.reservedQty) : "—"}</TableCell>
                    <TableCell className="text-xs font-bold">{records.length ? sum(records, (r) => r.availableQty) : "—"}</TableCell>
                    <TableCell className="text-xs">{records[0]?.minThreshold ?? "—"}</TableCell>
                    <TableCell className="text-xs">{records.length ? sum(records, (r) => r.inTransferQty) : "—"}</TableCell>
                    <TableCell><Badge variant={status.tone}>{status[isAr ? "ar" : "en"]}</Badge></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyNote>{t("لا توجد أرصدة لهذا الصنف.", "No stock for this product.")}</EmptyNote>
      )}
    </RecordPage>
  );
}
