import { ShieldAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export async function AdminAccessDenied() {
  const t = await getTranslations("adminAccess");

  return (
    <Card
      data-testid="admin-access-denied"
      className="mx-auto max-w-md items-center gap-3 rounded-xl border border-border bg-card p-8 text-center"
    >
      <ShieldAlert className="size-10 text-destructive" aria-hidden />
      <h1 className="text-base font-bold text-primary">{t("deniedTitle")}</h1>
      <p className="text-sm leading-6 text-muted-foreground">{t("deniedDescription")}</p>
      <Button asChild size="sm">
        <Link href="/admin">{t("backToOverview")}</Link>
      </Button>
    </Card>
  );
}
