"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  MoreVertical,
  FileSpreadsheet,
  Package,
  PauseCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Upload,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useAdmin } from "@/features/admin/admin-context";
import { DispensingBadge } from "@/features/admin/products/product-shared";
import { TaxonomyCard } from "@/features/admin/products/taxonomy-card";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/types/domain";

type ProductsSubTab = "products" | "categories" | "brands" | "imports";

const PAGE_SIZE = 10;

export function AdminProductsManagementView() {
  const searchParams = useSearchParams();
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    products,
    categories,
    brands,
    importJobs,
    updateProduct,
    branches,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<ProductsSubTab>(() => {
    const tab = searchParams.get("tab");
    return tab === "categories" || tab === "brands" || tab === "imports" ? tab : "products";
  });
  const [search, setSearch] = React.useState("");
  const [catFilter, setCatFilter] = React.useState("all");
  const [dispFilter, setDispFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["ap-10421", "ap-10892"]);

  const [brandFilter, setBrandFilter] = React.useState("all");
  const [priceFilter, setPriceFilter] = React.useState("all");
  const [branchFilter, setBranchFilter] = React.useState("all");
  const [sort, setSort] = React.useState("updated");
  const [page, setPage] = React.useState(1);

  /** Any filter change goes back to the first page. */
  const filterBy = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };
  const resetFilters = () => {
    for (const setter of [setCatFilter, setDispFilter, setStatusFilter, setBrandFilter, setPriceFilter, setBranchFilter]) {
      setter("all");
    }
    setSearch("");
    setSort("updated");
    setPage(1);
  };

  const filteredProducts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const [min, max] = priceFilter === "all" ? [0, Infinity] : priceFilter.split("-").map(Number);
    const matches = products.filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (brandFilter !== "all" && p.brand !== brandFilter) return false;
      if (dispFilter !== "all" && p.dispensing !== dispFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (p.salePrice < min || p.salePrice > (max || Infinity)) return false;
      if (branchFilter !== "all" && !(p.stockByBranch[branchFilter] > 0)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.activeIngredient.toLowerCase().includes(q)
      );
    });
    if (sort === "name") return matches.toSorted((a, b) => a.name.localeCompare(b.name, "ar"));
    if (sort === "price_asc") return matches.toSorted((a, b) => a.salePrice - b.salePrice);
    if (sort === "price_desc") return matches.toSorted((a, b) => b.salePrice - a.salePrice);
    return matches;
  }, [products, search, catFilter, brandFilter, dispFilter, statusFilter, priceFilter, branchFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageProducts = filteredProducts.slice(firstIndex, firstIndex + PAGE_SIZE);
  const allOnPageSelected = pageProducts.length > 0 && pageProducts.every((p) => selectedIds.includes(p.id));

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching Figma 28:5042 */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "المنتجات" : "Products"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "المنتجات" : "Products Catalog"}
            </h1>
            <Badge variant="info">
              {isAr ? "كتالوج مركزي متعدد الفروع" : "Multi-Branch Central Catalog"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "إدارة البيانات المركزية للمنتجات، التسعير، قواعد الصرف، وربط التصنيفات والعلامات التجارية عبر الفروع."
              : "Central product data, pricing, dispensing rules, categories, brands, and Excel import."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => toast.success(isAr ? "تم تصدير قائمة المنتجات (CSV)" : "Products exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير القائمة" : "Export"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 border-info bg-card px-4 text-info hover:bg-info-soft"
            asChild
          >
            <Link href="/admin/products/import">
              <FileSpreadsheet className="size-4" />
              <span>{isAr ? "استيراد من Excel" : "Import Excel"}</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="h-9 gap-1.5 px-4 font-semibold">
            <Link href="/admin/products/new">
              <Plus className="size-4" />
              <span>{isAr ? "إضافة منتج جديد" : "Add Product"}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs matching Figma 28:5042 segmented bar */}
      <div className="no-scrollbar flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1">
        {(
          [
            { id: "products", ar: "قائمة المنتجات", en: "Products List" },
            { id: "categories", ar: "التصنيفات", en: "Categories" },
            { id: "brands", ar: "العلامات التجارية", en: "Brands" },
            { id: "imports", ar: "سجل عمليات الاستيراد", en: "Import History" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? "default" : "ghost"}
            onClick={() => setActiveTab(tab.id)}
          >
            {isAr ? tab.ar : tab.en}
          </Button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS LIST */}
      {activeTab === "products" ? (
        <>
          {/* 5 KPI Cards matching Figma 28:5042 */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: isAr ? "إجمالي المنتجات" : "Total Products", val: "1,482", icon: Package, cls: "bg-secondary text-primary" },
              { label: isAr ? "المنتجات النشطة" : "Active", val: "1,318", icon: CheckCircle2, cls: "bg-success-soft text-success" },
              { label: isAr ? "المنتجات غير النشطة" : "Inactive", val: "116", icon: PauseCircle, cls: "bg-secondary text-muted-foreground" },
              { label: isAr ? "تحتاج مراجعة بيانات" : "Needs Review", val: "48", icon: AlertCircle, cls: "bg-warning-soft text-warning" },
              { label: isAr ? "تتطلب صرفًا خاصًا (Rx)" : "Rx / Review", val: "412", icon: ClipboardList, cls: "bg-info-soft text-info" },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Card key={k.label} className="flex-row items-center justify-between gap-2 rounded-xl border border-border bg-card p-4">
                  <div>
                    <span className="text-[11px] text-muted-foreground">{k.label}</span>
                    <p className="font-mono text-xl font-bold text-primary">{k.val}</p>
                  </div>
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${k.cls}`}>
                    <Icon className="size-4.5" />
                  </span>
                </Card>
              );
            })}
          </div>

          {/* Filters Card */}
          <Card className="gap-3 rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => filterBy(setSearch)(e.target.value)}
                  placeholder={
                    isAr
                      ? "مثال: باراسيتامول، 62210045، Panadol..."
                      : "Search name, barcode, or active ingredient..."
                  }
                  className="ps-9"
                />
              </div>

              <Select value={catFilter} onValueChange={filterBy(setCatFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "جميع التصنيفات" : "All Categories"}</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={brandFilter} onValueChange={filterBy(setBrandFilter)}>
                <SelectTrigger className="w-full" aria-label={isAr ? "العلامة التجارية" : "Brand"}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "جميع العلامات" : "All Brands"}</SelectItem>
                  {brands.map((b) => (
                    <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={dispFilter} onValueChange={filterBy(setDispFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل أنواع الصرف" : "All Dispensing"}</SelectItem>
                  <SelectItem value="otc">{isAr ? "شراء مباشر OTC" : "OTC"}</SelectItem>
                  <SelectItem value="rx_required">{isAr ? "وصفة طبية Rx" : "Rx Required"}</SelectItem>
                  <SelectItem value="pharmacist_review">{isAr ? "مراجعة صيدلي" : "Pharmacist Review"}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={filterBy(setStatusFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
                  <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                  <SelectItem value="needs_review">{isAr ? "يحتاج مراجعة" : "Needs Review"}</SelectItem>
                  <SelectItem value="inactive">{isAr ? "غير نشط" : "Inactive"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-2 lg:grid-cols-4">
              <Select value={priceFilter} onValueChange={filterBy(setPriceFilter)}>
                <SelectTrigger className="w-full" aria-label={isAr ? "نطاق السعر" : "Price range"}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "جميع الأسعار" : "All prices"}</SelectItem>
                  <SelectItem value="0-100">{isAr ? "حتى 100 ج.م" : "Up to 100 EGP"}</SelectItem>
                  <SelectItem value="100-300">{isAr ? "من 100 إلى 300 ج.م" : "100 to 300 EGP"}</SelectItem>
                  <SelectItem value="300-0">{isAr ? "أكثر من 300 ج.م" : "Over 300 EGP"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={branchFilter} onValueChange={filterBy(setBranchFilter)}>
                <SelectTrigger className="w-full" aria-label={isAr ? "توفر الفروع" : "Branch availability"}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل الفروع" : "All branches"}</SelectItem>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{isAr ? "متوفر في" : "In stock at"} {b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={filterBy(setSort)}>
                <SelectTrigger className="w-full" aria-label={isAr ? "ترتيب حسب" : "Sort by"}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="updated">{isAr ? "الأحدث تعديلاً" : "Recently updated"}</SelectItem>
                  <SelectItem value="name">{isAr ? "الاسم" : "Name"}</SelectItem>
                  <SelectItem value="price_asc">{isAr ? "السعر: الأقل أولاً" : "Price: low to high"}</SelectItem>
                  <SelectItem value="price_desc">{isAr ? "السعر: الأعلى أولاً" : "Price: high to low"}</SelectItem>
                </SelectContent>
              </Select>
              <Button type="button" variant="outline" className="justify-self-start" onClick={resetFilters}>
                <RotateCcw />
                {isAr ? "إعادة تعيين" : "Reset"}
              </Button>
            </div>

            {selectedIds.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info-border bg-info-soft px-3.5 py-2 text-xs">
                <span className="font-bold text-primary">
                  {isAr
                    ? `تم تحديد ${selectedIds.length} منتج من القائمة`
                    : `${selectedIds.length} products selected`}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="bg-card"
                    onClick={() => {
                      selectedIds.forEach((id) => updateProduct(id, { status: "active" }));
                      toast.success(isAr ? "تم تفعيل المحدد" : "Activated selected");
                    }}
                  >
                    {isAr ? "تفعيل المحدد" : "Activate"}
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="bg-card"
                    onClick={() => {
                      selectedIds.forEach((id) => updateProduct(id, { status: "inactive" }));
                      toast.info(isAr ? "تم تعطيل المحدد" : "Deactivated selected");
                    }}
                  >
                    {isAr ? "تعطيل المحدد" : "Deactivate"}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" size="xs" variant="outline" className="bg-card">
                        {isAr ? "تغيير التصنيف" : "Change category"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {categories.map((c) => (
                        <DropdownMenuItem
                          key={c.id}
                          onSelect={() => {
                            selectedIds.forEach((id) => updateProduct(id, { category: c.name }));
                            toast.success(isAr ? "تم تغيير تصنيف المحدد" : "Category changed");
                          }}
                        >
                          {c.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ) : null}
          </Card>

          {/* Products Table or Empty State (28:5587) */}
          {filteredProducts.length === 0 ? (
            <EmptyStateCard
              icon={<Package className="size-7" />}
              title={isAr ? "لا توجد منتجات مطابقة للفلاتر" : "No matching products"}
              description={
                isAr
                  ? "جرّب تعديل كلمات البحث أو إعادة تعيين الفلاتر."
                  : "Try adjusting your search or resetting filters."
              }
              actionLabel={isAr ? "إعادة تعيين الفلاتر" : "Reset Filters"}
              onAction={resetFilters}
            />
          ) : (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <div className="overflow-x-auto">
                <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          aria-label={isAr ? "تحديد كل الصفحة" : "Select page"}
                          checked={allOnPageSelected}
                          onCheckedChange={(v) => {
                            const ids = pageProducts.map((p) => p.id);
                            setSelectedIds((prev) =>
                              v ? [...new Set([...prev, ...ids])] : prev.filter((x) => !ids.includes(x)),
                            );
                          }}
                        />
                      </TableHead>
                      <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                      <TableHead>{isAr ? "الباركود" : "Barcode"}</TableHead>
                      <TableHead>{isAr ? "التصنيف" : "Category"}</TableHead>
                      <TableHead>{isAr ? "العلامة" : "Brand"}</TableHead>
                      <TableHead>{isAr ? "المادة الفعالة" : "Active Ingredient"}</TableHead>
                      <TableHead>{isAr ? "سعر البيع" : "Sale Price"}</TableHead>
                      <TableHead>{isAr ? "نوع الصرف" : "Dispensing"}</TableHead>
                      <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                      <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageProducts.map((p) => {
                      const checked = selectedIds.includes(p.id);
                      return (
                        <TableRow key={p.id}>
                          <TableCell>
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(v) =>
                                setSelectedIds((prev) =>
                                  v ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                                )
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                                <Image
                                  src={p.imageUrl}
                                  alt={p.name}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-primary">{p.name}</p>
                                <p className="font-mono text-[10px] text-muted-foreground">{p.sku}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{p.barcode}</TableCell>
                          <TableCell className="text-xs">{p.category}</TableCell>
                          <TableCell className="text-xs font-medium">{p.brand}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {p.activeIngredient}
                          </TableCell>
                          <TableCell className="font-mono text-xs font-bold text-primary">
                            {p.salePrice.toFixed(2)} EGP
                          </TableCell>
                          <TableCell><DispensingBadge value={p.dispensing} /></TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                p.status === "active"
                                  ? "success"
                                  : p.status === "needs_review"
                                    ? "warning"
                                    : "outline"
                              }
                            >
                              {p.status === "active"
                                ? isAr
                                  ? "نشط"
                                  : "Active"
                                : p.status === "needs_review"
                                  ? isAr
                                    ? "يحتاج مراجعة"
                                    : "Needs Review"
                                  : isAr
                                    ? "غير نشط"
                                    : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button asChild variant="ghost" size="icon-xs">
                                <Link href={`/admin/products/${p.id}`} aria-label="View product">
                                  <Eye className="size-4 text-info" />
                                </Link>
                              </Button>
                              <Button asChild variant="ghost" size="icon-xs">
                                <Link href={`/admin/products/${p.id}/edit`} aria-label="Edit product">
                                  <Pencil className="size-4 text-primary" />
                                </Link>
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button type="button" variant="ghost" size="icon-xs" aria-label={isAr ? "المزيد" : "More"}>
                                    <MoreVertical className="size-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem
                                    onSelect={() => {
                                      updateProduct(p.id, { status: p.status === "active" ? "inactive" : "active" });
                                      toast.success(isAr ? "تم تحديث حالة المنتج" : "Product status updated");
                                    }}
                                  >
                                    {p.status === "active" ? (isAr ? "تعطيل المنتج" : "Deactivate") : isAr ? "تفعيل المنتج" : "Activate"}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs">
                <span className="text-muted-foreground">
                  {isAr
                    ? `عرض ${firstIndex + 1}–${firstIndex + pageProducts.length} من أصل ${filteredProducts.length} منتج`
                    : `Showing ${firstIndex + 1}–${firstIndex + pageProducts.length} of ${filteredProducts.length}`}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button type="button" size="xs" variant="outline" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                    {isAr ? "السابق" : "Previous"}
                  </Button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                    <Button
                      key={number}
                      type="button"
                      size="xs"
                      variant={number === currentPage ? "default" : "outline"}
                      aria-current={number === currentPage ? "page" : undefined}
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </Button>
                  ))}
                  <Button type="button" size="xs" variant="outline" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
                    {isAr ? "التالي" : "Next"}
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </>
      ) : null}

      {/* TAB 2: CATEGORIES MANAGEMENT (28:7646) */}
      {activeTab === "categories" ? (
        <TaxonomyCard
          title={isAr ? "التصنيفات" : "Categories"}
          addHref="/admin/products/categories/new"
          addLabel={isAr ? "إضافة تصنيف" : "Add category"}
          headers={
            isAr
              ? ["التصنيف", "المعرّف (Slug)", "عدد المنتجات", "الحالة", "إجراءات"]
              : ["Category", "Slug", "Products", "Status", "Actions"]
          }
          rows={categories.map((c) => ({
            id: c.id,
            href: `/admin/products/categories/${c.id}`,
            name: c.name,
            detail: c.slug,
            count: c.productsCount,
            active: c.status === "active",
          }))}
        />
      ) : null}

      {/* TAB 3: BRANDS MANAGEMENT (28:8117) */}
      {activeTab === "brands" ? (
        <TaxonomyCard
          title={isAr ? "العلامات التجارية" : "Brands"}
          addHref="/admin/products/brands/new"
          addLabel={isAr ? "إضافة علامة تجارية" : "Add brand"}
          headers={
            isAr
              ? ["العلامة التجارية", "بلد المنشأ", "عدد المنتجات", "الحالة", "إجراءات"]
              : ["Brand", "Origin", "Products", "Status", "Actions"]
          }
          rows={brands.map((b) => ({
            id: b.id,
            href: `/admin/products/brands/${b.id}`,
            name: b.name,
            detail: b.country,
            count: b.productsCount,
            active: b.status === "active",
          }))}
        />
      ) : null}

      {/* TAB 4: IMPORT HISTORY (28:9934) */}
      {activeTab === "imports" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "سجل عمليات استيراد Excel" : "Excel Import History"}
            </h2>
            <Button asChild size="sm" className="gap-1.5">
              <Link href="/admin/products/import">
                <Upload className="size-4" />
                <span>{isAr ? "استيراد ملف جديد" : "New Import"}</span>
              </Link>
            </Button>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "اسم الملف" : "File Name"}</TableHead>
                <TableHead>{isAr ? "بواسطة" : "Uploaded By"}</TableHead>
                <TableHead>{isAr ? "التاريخ" : "Date"}</TableHead>
                <TableHead>{isAr ? "إجمالي الصفوف" : "Total Rows"}</TableHead>
                <TableHead>{isAr ? "تم استيراده / متخطى" : "Imported / Skipped"}</TableHead>
                <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {importJobs.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">
                    {job.fileName}
                  </TableCell>
                  <TableCell className="text-xs">{job.uploadedBy}</TableCell>
                  <TableCell className="font-mono text-xs">{job.createdAt}</TableCell>
                  <TableCell className="font-mono">{job.totalRows}</TableCell>
                  <TableCell className="font-mono text-xs">
                    <span className="font-bold text-success">{job.importedRows}</span> /{" "}
                    <span className="text-warning">{job.skippedRows}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        job.status === "completed"
                          ? "success"
                          : job.status === "partial"
                            ? "warning"
                            : "destructive"
                      }
                    >
                      {job.status === "completed"
                        ? isAr
                          ? "مكتمل"
                          : "Completed"
                        : isAr
                          ? "ناجح جزئيًا"
                          : "Partial"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

    </div>
  );
}
