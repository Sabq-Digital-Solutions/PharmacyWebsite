"use client";

import { Pencil, Plus } from "lucide-react";
import { useLocale } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";

export function TaxonomyCard({
  title,
  addHref,
  addLabel,
  headers,
  rows,
}: {
  title: string;
  addHref: string;
  addLabel: string;
  headers: string[];
  rows: { id: string; href: string; name: string; detail: string; count: number; active: boolean }[];
}) {
  const isAr = useLocale() === "ar";
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
        <h2 className="text-base font-bold text-primary">{title}</h2>
        <Button asChild size="sm">
          <Link href={addHref}>
            <Plus />
            {addLabel}
          </Link>
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {headers.map((header) => (
              <TableHead key={header}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-bold text-primary">{row.name}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{row.detail}</TableCell>
              <TableCell className="font-mono font-bold">{row.count}</TableCell>
              <TableCell>
                <Badge variant={row.active ? "success" : "outline"}>
                  {row.active ? (isAr ? "نشط" : "Active") : isAr ? "مخفي" : "Hidden"}
                </Badge>
              </TableCell>
              <TableCell>
                <Button asChild variant="ghost" size="icon-xs">
                  <Link href={row.href} aria-label={`${isAr ? "تعديل" : "Edit"} ${row.name}`}>
                    <Pencil className="size-4 text-primary" />
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
