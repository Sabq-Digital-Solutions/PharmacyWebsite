/** Static demo details for the seeded insurance claims (Figma 42:34720..42:36561). */
export interface AdminClaimDocument {
  title: string;
  file: string;
  quality: "clear" | "unclear" | "unreadable";
}

export interface AdminClaimDetail {
  beneficiary: string;
  relation: string;
  customerMessage: string;
  reviewer: string;
  documents: AdminClaimDocument[];
}

const card = (side: "front" | "back", quality: AdminClaimDocument["quality"] = "clear"): AdminClaimDocument => ({
  title: side === "front" ? "بطاقة التأمين — الوجه الأمامي" : "بطاقة التأمين — الوجه الخلفي",
  file: `insurance_${side}.jpg`,
  quality,
});

export const ADMIN_CLAIM_DETAILS: Record<string, AdminClaimDetail> = {
  "ic-1": {
    beneficiary: "سلمى طارق حسن",
    relation: "المشترك نفسه",
    customerMessage: "الروشتة صادرة من عيادة الباطنة وتغطي الأدوية المزمنة.",
    reviewer: "إيمان خالد (خدمة العملاء)",
    documents: [card("front"), card("back", "unclear"), { title: "نموذج الموافقة الطبية", file: "approval_form.pdf", quality: "unreadable" }],
  },
  "ic-2": {
    beneficiary: "أحمد محمود عبد الرحمن",
    relation: "المشترك نفسه",
    customerMessage: "أرفقت نموذج الصرف من الطبيب المعالج.",
    reviewer: "إيمان خالد (خدمة العملاء)",
    documents: [card("front", "unclear")],
  },
};
