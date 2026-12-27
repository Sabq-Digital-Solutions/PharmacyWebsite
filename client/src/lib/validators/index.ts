import { z } from "zod";

/**
 * Shared Zod validation schemas for Al-Omran Pharmacy forms.
 * Error keys match `validation.*` in messages/ar.json and messages/en.json.
 */

export const egyptianPhoneRegex = /^01[0125][0-9]{8}$/;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Prescriptions and insurance documents: image or PDF, up to 5 MB. */
export function isAcceptedUpload(file: File): boolean {
  const isAllowedType =
    file.type.startsWith("image/") || file.type === "application/pdf";
  return isAllowedType && file.size <= MAX_UPLOAD_BYTES;
}

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "minLength"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  email: z.union([z.literal(""), z.string().trim().email("invalidEmail")]),
  street: z.string().trim().min(3, "required"),
  building: z.string().trim().min(1, "required"),
});

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "required")
    .refine(
      (val) =>
        egyptianPhoneRegex.test(val) ||
        z.string().email().safeParse(val).success,
      "invalidEmail"
    ),
  password: z.string().min(8, "passwordMin"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "minLength"),
    phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
    email: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || z.string().email().safeParse(val).success,
        "invalidEmail"
      ),
    password: z.string().min(8, "passwordMin"),
    confirmPassword: z.string().min(8, "passwordMin"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "passwordsMismatch",
  });

export const otpSchema = z.object({
  code: z.string().trim().regex(/^[0-9]{6}$/, "invalidOtp"),
});

export const addressSchema = z.object({
  label: z.string().trim().min(2, "minLength"),
  district: z.string().trim().min(2, "required"),
  street: z.string().trim().min(3, "required"),
  building: z.string().trim().min(1, "required"),
  floor: z.string().trim().optional(),
  apartment: z.string().trim().optional(),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  isDefault: z.boolean().default(false),
});

export const prescriptionRequestSchema = z.object({
  fullName: z.string().trim().min(3, "minLength"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  district: z.string().trim().min(2, "required"),
  notes: z.string().trim().max(500).optional(),
  fileName: z.string().min(1, "fileRequired"),
});

export const insuranceRequestSchema = z.object({
  providerId: z.string().min(1, "required"),
  cardNumber: z.string().trim().min(4, "required"),
  fullName: z.string().trim().min(3, "minLength"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  notes: z.string().trim().max(500).optional(),
  fileName: z.string().min(1, "fileRequired"),
});

export const guestOrderLookupSchema = z.object({
  orderNumber: z.string().trim().min(4, "required"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
});

export const contactUsSchema = z.object({
  fullName: z.string().trim().min(3, "minLength"),
  email: z.string().trim().email("invalidEmail"),
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  subject: z.string().trim().min(3, "minLength"),
  message: z.string().trim().min(10, "minLength"),
});

export const quickConsultationSchema = z.object({
  phone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  notes: z.string().trim().min(3, "minLength").max(300),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type PrescriptionRequestInput = z.infer<typeof prescriptionRequestSchema>;
export type InsuranceRequestInput = z.infer<typeof insuranceRequestSchema>;
export type ContactUsInput = z.infer<typeof contactUsSchema>;
export type QuickConsultationInput = z.infer<typeof quickConsultationSchema>;
