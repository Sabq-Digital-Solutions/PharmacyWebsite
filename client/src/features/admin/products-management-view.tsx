"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileSpreadsheet,
  Package,
  PauseCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Upload,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useAdmin } from "@/features/admin/admin-context";
import type {
  AdminProduct,
  AdminProductDispensing,
  AdminProductStatus,
} from "@/types/admin";
import type { Locale } from "@/types/domain";

const DEFAULT_PRODUCT_IMAGE = "/images/product-amoun-24.webp";

type ProductsSubTab = "products" | "categories" | "brands" | "imports";

export function AdminProductsManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    products,
    categories,
    brands,
    importJobs,
    branches,
    addProduct,
    updateProduct,
    addCategory,
    addBrand,
    addImportJob,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<ProductsSubTab>("products");
  const [search, setSearch] = React.useState("");
  const [catFilter, setCatFilter] = React.useState("all");
  const [dispFilter, setDispFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["ap-10421", "ap-10892"]);

  // Modals
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingProd, setEditingProd] = React.useState<AdminProduct | null>(null);
  const [detailsProd, setDetailsProd] = React.useState<AdminProduct | null>(null);
  const [importOpen, setImportOpen] = React.useState(false);
  const [importStep, setImportStep] = React.useState(1);
  const [importFile, setImportFile] = React.useState("");

  const [catName, setCatName] = React.useState("");
  const [brandName, setBrandName] = React.useState("");
  const [brandCountry, setBrandCountry] = React.useState("مصر");

  // Product form fields
  const [pName, setPName] = React.useState("");
  const [pSku, setPSku] = React.useState("");
  const [pBarcode, setPBarcode] = React.useState("");
  const [pIng, setPIng] = React.useState("");
  const [pBrand, setPBrand] = React.useState("GSK");
  const [pCat, setPCat] = React.useState("الأدوية");
  const [pCost, setPCost] = React.useState("50");
  const [pPrice, setPPrice] = React.useState("75");
  const [pDisp, setPDisp] = React.useState<AdminProductDispensing>("otc");
  const [pStatus, setPStatus] = React.useState<AdminProductStatus>("active");
  const [pImage, setPImage] = React.useState(DEFAULT_PRODUCT_IMAGE);

  const filteredProducts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (dispFilter !== "all" && p.dispensing !== dispFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.activeIngredient.toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter, dispFilter, statusFilter]);

  const openAddProduct = () => {
    setEditingProd(null);
    setPName("");
    setPSku(`SKU-${10500 + products.length}`);
    setPBarcode("");
    setPIng("");
    setPBrand("GSK");
    setPCat("الأدوية");
    setPCost("50");
    setPPrice("75");
    setPDisp("otc");
    setPStatus("active");
    setPImage(DEFAULT_PRODUCT_IMAGE);
    setFormOpen(true);
  };

  const openEditProduct = (p: AdminProduct) => {
    setEditingProd(p);
    setPName(p.name);
    setPSku(p.sku);
    setPBarcode(p.barcode);
    setPIng(p.activeIngredient);
    setPBrand(p.brand);
    setPCat(p.category);
    setPCost(String(p.costPrice));
    setPPrice(String(p.salePrice));
    setPDisp(p.dispensing);
    setPStatus(p.status);
    setPImage(p.imageUrl);
    setFormOpen(true);
  };

  const handleSaveProduct = () => {
    if (!pName.trim() || !pSku.trim() || !pBarcode.trim()) {
      toast.error(isAr ? "يرجى إدخال اسم المنتج والـ SKU والباركود" : "Enter name, SKU and barcode");
      return;
    }
    if (!(Number(pPrice) > 0) || !(Number(pCost) >= 0)) {
      toast.error(isAr ? "يرجى إدخال سعر بيع وتكلفة صحيحين" : "Enter a valid sale price and cost");
      return;
    }
    const isDuplicate = products.some(
      (p) =>
        p.id !== editingProd?.id &&
        (p.barcode === pBarcode.trim() || p.sku === pSku.trim())
    );
    if (isDuplicate) {
      toast.error(isAr ? "الباركود أو الـ SKU مستخدم لمنتج آخر" : "Barcode or SKU already in use");
      return;
    }
    const payload = {
      sku: pSku.trim(),
      barcode: pBarcode.trim(),
      name: pName.trim(),
      activeIngredient: pIng.trim() || "—",
      brand: pBrand,
      category: pCat,
      costPrice: Number(pCost),
      salePrice: Number(pPrice),
      dispensing: pDisp,
      status: pStatus,
      imageUrl: pImage,
      stockByBranch: editingProd?.stockByBranch ?? {},
    };
    if (editingProd) {
      updateProduct(editingProd.id, payload);
      toast.success(isAr ? "تم تحديث بيانات المنتج" : "Product updated");
    } else {
      addProduct(payload);
      toast.success(isAr ? "تمت إضافة المنتج للكتالوج" : "Product added");
    }
    setFormOpen(false);
  };

  const dispensingBadge = (d: AdminProductDispensing) => {
    if (d === "otc")
      return <Badge variant="success">{isAr ? "شراء مباشر OTC" : "OTC Direct"}</Badge>;
    if (d === "rx_required")
      return <Badge variant="destructive">{isAr ? "يتطلب وصفة طبية" : "Rx Required"}</Badge>;
    return <Badge variant="warning">{isAr ? "يتطلب مراجعة صيدلي" : "Pharmacist Review"}</Badge>;
  };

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
            onClick={() => {
              setImportStep(1);
              setImportOpen(true);
            }}
          >
            <FileSpreadsheet className="size-4" />
            <span>{isAr ? "استيراد من Excel" : "Import Excel"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={openAddProduct}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إضافة منتج جديد" : "Add Product"}</span>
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isAr
                      ? "مثال: باراسيتامول، 62210045، Panadol..."
                      : "Search name, barcode, or active ingredient..."
                  }
                  className="ps-9"
                />
              </div>

              <Select value={catFilter} onValueChange={setCatFilter}>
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

              <Select value={dispFilter} onValueChange={setDispFilter}>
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

              <Select value={statusFilter} onValueChange={setStatusFilter}>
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
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setSearch("");
                      setCatFilter("all");
                      setDispFilter("all");
                      setStatusFilter("all");
                    }}
                  >
                    <RotateCcw className="size-3.5" />
                    <span>{isAr ? "إعادة تعيين" : "Reset"}</span>
                  </Button>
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
              onAction={() => {
                setSearch("");
                setCatFilter("all");
                setDispFilter("all");
                setStatusFilter("all");
              }}
            />
          ) : (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10" />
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
                    {filteredProducts.map((p) => {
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
                          <TableCell>{dispensingBadge(p.dispensing)}</TableCell>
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
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="View product"
                                onClick={() => setDetailsProd(p)}
                              >
                                <Eye className="size-4 text-info" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Edit product"
                                onClick={() => openEditProduct(p)}
                              >
                                <Pencil className="size-4 text-primary" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          )}
        </>
      ) : null}

      {/* TAB 2: CATEGORIES MANAGEMENT (28:7646) */}
      {activeTab === "categories" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 lg:col-span-8">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "التصنيف" : "Category"}</TableHead>
                  <TableHead>{isAr ? "المعرّف (Slug)" : "Slug"}</TableHead>
                  <TableHead>{isAr ? "عدد المنتجات" : "Products"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-bold text-primary">{c.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{c.slug}</TableCell>
                    <TableCell className="font-mono font-bold">{c.productsCount}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "active" ? "success" : "outline"}>
                        {c.status === "active" ? (isAr ? "نشط" : "Active") : isAr ? "مخفي" : "Hidden"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "إضافة تصنيف جديد" : "Add New Category"}
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "اسم التصنيف" : "Category Name"}</Label>
                <Input
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder={isAr ? "مثال: مستلزمات الإسعافات" : "e.g. First Aid"}
                />
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (!catName.trim()) return;
                  addCategory({
                    name: catName.trim(),
                    slug: catName.trim().toLowerCase().replace(/\s+/g, "-"),
                    productsCount: 0,
                    status: "active",
                  });
                  setCatName("");
                  toast.success(isAr ? "تمت إضافة التصنيف" : "Category added");
                }}
              >
                {isAr ? "حفظ التصنيف" : "Save Category"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 3: BRANDS MANAGEMENT (28:8117) */}
      {activeTab === "brands" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 lg:col-span-8">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "العلامة التجارية" : "Brand"}</TableHead>
                  <TableHead>{isAr ? "بلد المنشأ" : "Origin"}</TableHead>
                  <TableHead>{isAr ? "عدد المنتجات" : "Products"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brands.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-bold text-primary">{b.name}</TableCell>
                    <TableCell className="text-xs">{b.country}</TableCell>
                    <TableCell className="font-mono font-bold">{b.productsCount}</TableCell>
                    <TableCell>
                      <Badge variant="success">{isAr ? "نشط" : "Active"}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "إضافة علامة تجارية" : "Add New Brand"}
            </h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "اسم العلامة" : "Brand Name"}</Label>
                <Input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Bioderma"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "بلد المنشأ" : "Country"}</Label>
                <Input
                  value={brandCountry}
                  onChange={(e) => setBrandCountry(e.target.value)}
                />
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (!brandName.trim()) return;
                  addBrand({
                    name: brandName.trim(),
                    country: brandCountry.trim() || "مصر",
                    productsCount: 0,
                    status: "active",
                  });
                  setBrandName("");
                  toast.success(isAr ? "تمت إضافة العلامة التجارية" : "Brand added");
                }}
              >
                {isAr ? "حفظ العلامة" : "Save Brand"}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 4: IMPORT HISTORY (28:9934) */}
      {activeTab === "imports" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "سجل عمليات استيراد Excel" : "Excel Import History"}
            </h2>
            <Button
              type="button"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                setImportStep(1);
                setImportFile("");
                setImportOpen(true);
              }}
            >
              <Upload className="size-4" />
              <span>{isAr ? "استيراد ملف جديد" : "New Import"}</span>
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

      {/* 5-Tab Product Details Modal (28:6514 .. 28:7443) */}
      <Dialog open={Boolean(detailsProd)} onOpenChange={(o) => !o && setDetailsProd(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{detailsProd?.name}</DialogTitle>
            <DialogDescription className="font-mono">
              {detailsProd?.sku} • {detailsProd?.barcode}
            </DialogDescription>
          </DialogHeader>
          {detailsProd ? (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">{isAr ? "نظرة عامة" : "Overview"}</TabsTrigger>
                <TabsTrigger value="pricing">{isAr ? "التسعير" : "Pricing"}</TabsTrigger>
                <TabsTrigger value="stock">{isAr ? "الفروع" : "Stock"}</TabsTrigger>
                <TabsTrigger value="batches">{isAr ? "التشغيلات" : "Batches"}</TabsTrigger>
                <TabsTrigger value="activity">{isAr ? "النشاط" : "Activity"}</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="grid grid-cols-2 gap-3 pt-3 text-xs">
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "المادة الفعالة" : "Active Ingredient"}</span>
                  <p className="mt-1 font-bold text-primary">{detailsProd.activeIngredient}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "التصنيف والعلامة" : "Category & Brand"}</span>
                  <p className="mt-1 font-bold text-primary">
                    {detailsProd.category} — {detailsProd.brand}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="grid grid-cols-3 gap-3 pt-3 text-xs">
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "سعر التكلفة" : "Cost Price"}</span>
                  <p className="mt-1 font-mono text-base font-bold text-primary">{detailsProd.costPrice} EGP</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "سعر البيع" : "Sale Price"}</span>
                  <p className="mt-1 font-mono text-base font-bold text-success">{detailsProd.salePrice} EGP</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "هامش الربح" : "Margin"}</span>
                  <p className="mt-1 font-mono text-base font-bold text-info">
                    {(((detailsProd.salePrice - detailsProd.costPrice) / detailsProd.salePrice) * 100).toFixed(1)}%
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="stock" className="flex flex-col gap-2 pt-3 text-xs">
                {branches.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <span className="font-semibold text-primary">{b.name}</span>
                    <Badge variant="secondary" className="font-mono">
                      {detailsProd.stockByBranch[b.id] ?? 0} {isAr ? "عبوة" : "units"}
                    </Badge>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="batches" className="pt-3 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-mono font-bold text-primary">B-25091</p>
                    <p className="text-muted-foreground">{isAr ? "صلاحية حتى 2027-09-30" : "Expires 2027-09-30"}</p>
                  </div>
                  <Badge variant="success">{isAr ? "صالحة" : "Valid"}</Badge>
                </div>
              </TabsContent>

              <TabsContent value="activity" className="pt-3 text-xs text-muted-foreground">
                {isAr ? `آخر تعديل: ${detailsProd.updatedAt} بواسطة د. محمود عمران` : `Last updated: ${detailsProd.updatedAt}`}
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Add / Edit Product Dialog (28:5867 & 28:6225) */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProd ? (isAr ? "تعديل بيانات المنتج" : "Edit Product") : isAr ? "إضافة منتج جديد" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-3 py-2 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>{isAr ? "اسم المنتج" : "Product Name"}</Label>
              <Input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="بنادول إكسترا 24 قرص" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>SKU</Label>
              <Input dir="ltr" value={pSku} onChange={(e) => setPSku(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الباركود" : "Barcode"}</Label>
              <Input dir="ltr" value={pBarcode} onChange={(e) => setPBarcode(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>{isAr ? "المادة الفعالة" : "Active Ingredient"}</Label>
              <Input value={pIng} onChange={(e) => setPIng(e.target.value)} placeholder="Paracetamol 500mg" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "التصنيف" : "Category"}</Label>
              <Select value={pCat} onValueChange={setPCat}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(new Set([...categories.map((c) => c.name), pCat])).map((name) => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "العلامة التجارية" : "Brand"}</Label>
              <Select value={pBrand} onValueChange={setPBrand}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(new Set([...brands.map((b) => b.name), pBrand])).map((name) => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الحالة" : "Status"}</Label>
              <Select value={pStatus} onValueChange={(v) => setPStatus(v as AdminProductStatus)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                  <SelectItem value="needs_review">{isAr ? "يحتاج مراجعة" : "Needs Review"}</SelectItem>
                  <SelectItem value="inactive">{isAr ? "غير نشط" : "Inactive"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "صورة المنتج" : "Product Image"}</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setPImage(URL.createObjectURL(file));
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "سعر التكلفة (ج.م)" : "Cost (EGP)"}</Label>
              <Input type="number" value={pCost} onChange={(e) => setPCost(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "سعر البيع (ج.م)" : "Sale Price (EGP)"}</Label>
              <Input type="number" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label>{isAr ? "قاعدة الصرف" : "Dispensing Rule"}</Label>
              <Select value={pDisp} onValueChange={(v) => setPDisp(v as AdminProductDispensing)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="otc">{isAr ? "شراء مباشر OTC" : "OTC Direct"}</SelectItem>
                  <SelectItem value="rx_required">{isAr ? "يتطلب وصفة طبية Rx" : "Rx Required"}</SelectItem>
                  <SelectItem value="pharmacist_review">{isAr ? "يتطلب مراجعة صيدلي" : "Pharmacist Review"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleSaveProduct}>
              {isAr ? "حفظ المنتج" : "Save Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 5-Step Excel Import Wizard Dialog (28:8527 .. 28:9724) */}
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "استيراد المنتجات من Excel" : "Excel Product Import Wizard"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? `الخطوة ${importStep} من 5 — رفع الملف، مطابقة الأعمدة، التحقق، حل التعارضات، والتأكيد.`
                : `Step ${importStep} of 5`}
            </DialogDescription>
          </DialogHeader>

          <Progress value={importStep * 20} className="h-2" />

          {importStep === 1 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-info bg-info-soft p-6 text-center">
              <FileSpreadsheet className="size-8 text-info" />
              <p className="text-sm font-bold text-primary">
                {isAr ? "اختر ملف Excel (.xlsx / .csv) للكتالوج" : "Select Excel (.xlsx / .csv) catalog file"}
              </p>
              <Input
                type="file"
                accept=".xlsx,.csv"
                onChange={(e) => setImportFile(e.target.files?.[0]?.name ?? "")}
                className="max-w-xs bg-card text-xs"
              />
            </div>
          ) : importStep === 2 ? (
            <div className="flex flex-col gap-2 text-xs">
              <p className="font-bold text-primary">{isAr ? "مطابقة أعمدة الملف:" : "Column Mapping:"}</p>
              {[
                ["Product_Name", isAr ? "اسم المنتج" : "Product Name"],
                ["Barcode", isAr ? "الباركود" : "Barcode"],
                ["Sale_Price", isAr ? "سعر البيع" : "Sale Price"],
                ["Dispensing_Rule", isAr ? "قاعدة الصرف" : "Dispensing Rule"],
              ].map(([src, dst]) => (
                <div key={src} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                  <span className="font-mono text-muted-foreground">{src}</span>
                  <Badge variant="success">← {dst}</Badge>
                </div>
              ))}
            </div>
          ) : importStep === 3 ? (
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-lg border border-border p-3">
                <p className="font-mono text-xl font-bold text-primary">240</p>
                <span className="text-muted-foreground">{isAr ? "إجمالي الصفوف" : "Total Rows"}</span>
              </div>
              <div className="rounded-lg border border-success/30 bg-success-soft p-3">
                <p className="font-mono text-xl font-bold text-success">234</p>
                <span>{isAr ? "جاهز للاستيراد" : "Valid"}</span>
              </div>
              <div className="rounded-lg border border-warning/30 bg-warning-soft p-3">
                <p className="font-mono text-xl font-bold text-warning">6</p>
                <span>{isAr ? "تكرارات / تعارض" : "Conflicts"}</span>
              </div>
            </div>
          ) : importStep === 4 ? (
            <div className="rounded-xl border border-warning/30 bg-warning-soft p-4 text-xs">
              <p className="font-bold text-warning-soft-foreground">
                {isAr
                  ? "سياسة حل التكرارات: تحديث الأسعار للأصناف الموجودة بنفس الباركود وتخطي الصفوف الناقصة (6 صفوف)."
                  : "Conflict rule: update existing prices by barcode and skip 6 incomplete rows."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <CheckCircle2 className="size-10 text-success" />
              <p className="text-base font-bold text-primary">
                {isAr ? "تم استيراد 234 منتج بنجاح!" : "234 products imported!"}
              </p>
            </div>
          )}

          <DialogFooter>
            {importStep < 5 ? (
              <>
                <Button variant="outline" onClick={() => setImportOpen(false)}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  disabled={!importFile}
                  onClick={() => {
                    if (importStep === 4) {
                      addImportJob({
                        fileName: importFile,
                        uploadedBy: "د. محمود عمران",
                        totalRows: 240,
                        importedRows: 234,
                        skippedRows: 6,
                        status: "partial",
                      });
                    }
                    setImportStep((s) => Math.min(5, s + 1));
                  }}
                >
                  {importStep === 4
                    ? isAr
                      ? "تأكيد وبدء الاستيراد"
                      : "Confirm Import"
                    : isAr
                      ? "التالي"
                      : "Next"}
                </Button>
              </>
            ) : (
              <Button onClick={() => setImportOpen(false)}>
                {isAr ? "إنهاء وعرض السجل" : "Done"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
