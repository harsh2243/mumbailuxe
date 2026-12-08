import { z } from "zod";
import { validateIndianMobileNumber } from "@/lib/utils";

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must be at least 10 digits")
    .refine(
      (val: string) => validateIndianMobileNumber(val).isValid,
      { message: "Please enter a valid 10-digit Indian mobile number (e.g. +91 98200 12345)" }
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
