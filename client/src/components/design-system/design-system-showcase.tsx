"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import {
  SEED_BRANDS,
  SEED_CATEGORIES,
  SEED_FEATURED_PRODUCTS,
  SEED_INSURANCE_PARTNERS,
  SEED_REVIEWS,
} from "@/data/seed";
import {
  quickConsultationSchema,
  type QuickConsultationInput,
} from "@/lib/validators";
import type { Locale } from "@/types/domain";

const STACK_ITEMS = [
  "Next.js 16 (App Router)",
  "TypeScript",
  "Tailwind CSS v4",
  "Shadcn UI (Radix + RTL)",
  "Zod",
  "React Hook Form",
  "TanStack React Query",
  "NextAuth v5",
  "next-intl (AR / EN)",
  "next-themes (Light / Dark)",
];

export function DesignSystemShowcase() {
  const t = useTranslations("designSystem");
  const tc = useTranslations("common");
  const tv = useTranslations("validation");
  const locale = useLocale() as Locale;
  const [checked, setChecked] = React.useState(true);
  const [notificationsOn, setNotificationsOn] = React.useState(true);

  const form = useForm<QuickConsultationInput>({
    resolver: zodResolver(quickConsultationSchema),
    defaultValues: {
      phone: "",
      notes: "",
    },
  });

  const onSubmit = (values: QuickConsultationInput) => {
    toast.success(t("validationSuccess"), {
      description: `${values.phone} — ${values.notes}`,
    });
  };

  const swatches = [
    { label: t("primaryLabel"), bg: "bg-primary", hexLight: "#123B70", hexDark: "#4C8FD1" },
    { label: t("accentLabel"), bg: "bg-accent", hexLight: "#F28C28", hexDark: "#F59E42" },
    { label: t("infoLabel"), bg: "bg-info", hexLight: "#2878B9", hexDark: "#5AA3DF" },
    { label: t("successLabel"), bg: "bg-success", hexLight: "#1B7A43", hexDark: "#34C271" },
    { label: t("warningLabel"), bg: "bg-warning", hexLight: "#B45309", hexDark: "#F5B342" },
    { label: t("destructiveLabel"), bg: "bg-destructive", hexLight: "#BA1A1A", hexDark: "#F06565" },
    { label: t("secondaryLabel"), bg: "bg-secondary border border-border", hexLight: "#EAF2F8", hexDark: "#182B43" },
    { label: t("borderLabel"), bg: "bg-border", hexLight: "#D5DFEB", hexDark: "#22354F" },
  ];

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Top Announcement Bar */}
      <div className="bg-header text-footer-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-2 font-medium">
            <ShieldCheck className="size-3.5 text-accent" />
            <span>{tc("deliveryBanner")}</span>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero Header */}
        <Card className="border-info-border bg-card">
          <CardHeader className="gap-3">
            <Badge variant="info" className="w-fit">
              {t("badge")}
            </Badge>
            <CardTitle className="text-2xl font-bold sm:text-4xl">
              {t("title")}
            </CardTitle>
            <CardDescription className="max-w-3xl text-sm leading-relaxed sm:text-base">
              {t("subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {STACK_ITEMS.map((item) => (
              <Badge key={item} variant="secondary">
                {item}
              </Badge>
            ))}
          </CardContent>
        </Card>

        {/* Color Tokens */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t("colorsTitle")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {swatches.map((swatch) => (
              <Card key={swatch.label} size="sm">
                <CardContent className="flex flex-col gap-3">
                  <div className={`h-16 w-full rounded-md ${swatch.bg}`} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold">{swatch.label}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      L: {swatch.hexLight} · D: {swatch.hexDark}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Shadcn Components Showcase */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t("componentsTitle")}</h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Buttons & Badges</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="default">
                    <ShoppingCart className="size-4" />
                    {tc("addToCart")}
                  </Button>
                  <Button variant="accent">
                    <FileText className="size-4" />
                    {tc("orderByPrescription")}
                  </Button>
                  <Button variant="info">{tc("orderByInsurance")}</Button>
                  <Button variant="secondary">{tc("shopNow")}</Button>
                  <Button variant="outline">{tc("branches")}</Button>
                  <Button variant="destructive">{tc("cancel")}</Button>
                </div>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  <Badge variant="default">{tc("brandShort")}</Badge>
                  <Badge variant="accent">{tc("orderByPrescription")}</Badge>
                  <Badge variant="success">{tc("inStock")}</Badge>
                  <Badge variant="warning">{tc("requiresPharmacyReview")}</Badge>
                  <Badge variant="destructive">{tc("requiresPrescription")}</Badge>
                  <Badge variant="info">{tc("orderByInsurance")}</Badge>
                </div>
                <Separator />
                <div className="flex flex-wrap items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="notif-switch"
                      checked={notificationsOn}
                      onCheckedChange={setNotificationsOn}
                    />
                    <Label htmlFor="notif-switch">{tc("toggleTheme")}</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="sample-check"
                      checked={checked}
                      onCheckedChange={(v) => setChecked(Boolean(v))}
                    />
                    <Label htmlFor="sample-check">{tc("confirm")}</Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Alerts (Light & Dark Adapted)</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Alert variant="info">
                  <Info />
                  <AlertTitle>{tc("orderByInsurance")}</AlertTitle>
                  <AlertDescription>{tc("deliveryBanner")}</AlertDescription>
                </Alert>
                <Alert variant="success">
                  <CheckCircle2 />
                  <AlertTitle>{tc("inStock")}</AlertTitle>
                  <AlertDescription>{t("validationSuccess")}</AlertDescription>
                </Alert>
                <Alert variant="warning">
                  <AlertTriangle />
                  <AlertTitle>{tc("requiresPharmacyReview")}</AlertTitle>
                  <AlertDescription>{t("subtitle")}</AlertDescription>
                </Alert>
                <Alert variant="destructive">
                  <XCircle />
                  <AlertTitle>{tc("requiresPrescription")}</AlertTitle>
                  <AlertDescription>{tv("fileRequired")}</AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Typography & React Hook Form + Zod */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("typographyTitle")}</CardTitle>
              <CardDescription>IBM Plex Sans Arabic + Inter</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p className="text-[32px] leading-10 font-bold">
                32px / Bold — {tc("brandName")}
              </p>
              <p className="text-[24px] leading-8 font-semibold">
                24px / SemiBold — {t("seedPreviewTitle")}
              </p>
              <p className="text-[16px] leading-6 font-medium">
                16px / Medium — {tc("orderByPrescription")}
              </p>
              <p className="text-[14px] leading-5.5 text-muted-foreground">
                14px / Regular — {t("subtitle")}
              </p>
              <p className="text-[12px] leading-4 text-subtle-foreground">
                12px / Caption — 265.00 {tc("currency")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("formPreviewTitle")}</CardTitle>
            </CardHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <CardContent>
                <FieldGroup>
                  <Field data-invalid={Boolean(form.formState.errors.phone)}>
                    <FieldLabel htmlFor="phone">{t("phoneLabel")}</FieldLabel>
                    <Input
                      id="phone"
                      dir="ltr"
                      placeholder={t("phonePlaceholder")}
                      aria-invalid={Boolean(form.formState.errors.phone)}
                      {...form.register("phone")}
                    />
                    {form.formState.errors.phone?.message ? (
                      <FieldError>
                        {tv(form.formState.errors.phone.message as "invalidPhone")}
                      </FieldError>
                    ) : null}
                  </Field>
                  <Field data-invalid={Boolean(form.formState.errors.notes)}>
                    <FieldLabel htmlFor="notes">{t("notesLabel")}</FieldLabel>
                    <Textarea
                      id="notes"
                      placeholder={t("notesPlaceholder")}
                      aria-invalid={Boolean(form.formState.errors.notes)}
                      {...form.register("notes")}
                    />
                    {form.formState.errors.notes?.message ? (
                      <FieldError>
                        {tv(form.formState.errors.notes.message as "minLength")}
                      </FieldError>
                    ) : null}
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="mt-4 justify-end border-t border-border">
                <Button type="submit" variant="accent">
                  {t("submitButton")}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>

        {/* Seed Data Preview Tabs */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">{t("seedPreviewTitle")}</h2>
          <Tabs defaultValue="products" className="w-full">
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="products">
                Products ({SEED_FEATURED_PRODUCTS.length})
              </TabsTrigger>
              <TabsTrigger value="categories">
                Categories ({SEED_CATEGORIES.length})
              </TabsTrigger>
              <TabsTrigger value="brands">
                Brands ({SEED_BRANDS.length})
              </TabsTrigger>
              <TabsTrigger value="insurance">
                Insurance ({SEED_INSURANCE_PARTNERS.length})
              </TabsTrigger>
              <TabsTrigger value="reviews">
                Reviews ({SEED_REVIEWS.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="mt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {SEED_FEATURED_PRODUCTS.map((product) => (
                  <Card key={product.id} className="justify-between">
                    <CardHeader className="gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            product.fulfillmentType === "prescription_required"
                              ? "destructive"
                              : product.fulfillmentType === "pharmacy_review"
                                ? "warning"
                                : "success"
                          }
                        >
                          {product.badgeLabel
                            ? product.badgeLabel[locale]
                            : tc("inStock")}
                        </Badge>
                        <Package className="size-4 text-muted-foreground" />
                      </div>
                      <CardDescription>{product.brandName[locale]}</CardDescription>
                      <CardTitle>{product.name[locale]}</CardTitle>
                    </CardHeader>
                    <CardFooter className="justify-between">
                      <span className="text-base font-bold text-primary">
                        {product.price.toFixed(2)} {tc("currency")}
                      </span>
                      <Button
                        size="sm"
                        variant={
                          product.fulfillmentType === "prescription_required"
                            ? "accent"
                            : product.fulfillmentType === "pharmacy_review"
                              ? "secondary"
                              : "default"
                        }
                      >
                        {product.ctaLabel[locale]}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="categories" className="mt-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {SEED_CATEGORIES.map((category) => (
                  <Card key={category.id} size="sm">
                    <CardContent className="flex items-center justify-between gap-2">
                      <span className="font-medium">{category.name[locale]}</span>
                      <Badge variant="secondary">{category.productCount}</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="brands" className="mt-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {SEED_BRANDS.map((brand) => (
                  <Card key={brand.id} size="sm">
                    <CardContent className="flex flex-col items-center gap-1 text-center">
                      <span className="font-semibold text-primary">
                        {brand.logoText}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {brand.name[locale]}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="insurance" className="mt-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SEED_INSURANCE_PARTNERS.map((partner) => (
                  <Card key={partner.id} size="sm">
                    <CardContent className="flex flex-col gap-1">
                      <span className="font-semibold">{partner.name[locale]}</span>
                      <span className="text-xs text-muted-foreground">
                        {partner.subtitle ? partner.subtitle[locale] : partner.type}
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {SEED_REVIEWS.map((review) => (
                  <Card key={review.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-accent">
                          {Array.from({ length: review.rating }).map((_, idx) => (
                            <Star key={idx} className="size-3.5 fill-current" />
                          ))}
                        </div>
                        <Badge variant="success">{review.tag[locale]}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm leading-relaxed text-muted-foreground">
                      “{review.comment[locale]}”
                    </CardContent>
                    <CardFooter className="gap-3">
                      <Avatar>
                        <AvatarFallback className="bg-secondary text-primary">
                          {review.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">
                          {review.customerName[locale]}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {review.district[locale]}
                        </span>
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </section>
      </main>
    </div>
  );
}
