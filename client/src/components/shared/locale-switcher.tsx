"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");

  const nextLocale = locale === "ar" ? "en" : "ar";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => router.replace(pathname, { locale: nextLocale })}
      className="gap-2"
    >
      <Languages className="size-4" />
      <span>{t("switchLanguage")}</span>
    </Button>
  );
}
