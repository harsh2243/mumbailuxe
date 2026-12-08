import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function generateBookingCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `MB-${year}-${random}`;
}

export function calculateNights(checkIn: Date | string, checkOut: Date | string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 1;
}

/**
 * Strict Indian Mobile Phone Number Validator
 * Validates that the number is a genuine 10-digit Indian mobile number
 * starting with 6, 7, 8, or 9 (with optional +91, 91, or 0 prefix).
 * Rejects random text, dummy repetitive sequences (0000000000, 9999999999, etc.)
 */
export function validateIndianMobileNumber(phone: string): {
  isValid: boolean;
  error?: string;
  normalized?: string;
  formatted?: string;
} {
  if (!phone || typeof phone !== "string") {
    return {
      isValid: false,
      error: "Phone number is required",
    };
  }

  // Remove whitespace, dashes, parens
  const trimmed = phone.trim();

  // Check if string contains any illegal alphabetic or special characters
  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      isValid: false,
      error: "Phone number cannot contain letters or alphabets.",
    };
  }

  // Extract only numerical digits
  const rawDigits = trimmed.replace(/\D/g, "");

  if (rawDigits.length < 10) {
    return {
      isValid: false,
      error: "Phone number is too short. Please enter a 10-digit mobile number.",
    };
  }

  let mobileDigits = rawDigits;

  // Handle +91 or 91 country code (12 digits)
  if (rawDigits.length === 12 && rawDigits.startsWith("91")) {
    mobileDigits = rawDigits.slice(2);
  } else if (rawDigits.length === 11 && rawDigits.startsWith("0")) {
    // Handle leading 0 (11 digits)
    mobileDigits = rawDigits.slice(1);
  }

  // Must now be exactly 10 digits
  if (mobileDigits.length !== 10) {
    return {
      isValid: false,
      error: "Invalid phone number length. Indian mobile numbers must be exactly 10 digits.",
    };
  }

  // Indian mobile numbers must start with 6, 7, 8, or 9
  if (!/^[6-9]/.test(mobileDigits)) {
    return {
      isValid: false,
      error: "Invalid mobile number. Valid Indian mobile numbers must start with 6, 7, 8, or 9.",
    };
  }

  // Check for dummy repetitive numbers (e.g. 0000000000, 1111111111, 9999999999)
  if (/^(\d)\1{9}$/.test(mobileDigits)) {
    return {
      isValid: false,
      error: "Please enter a genuine mobile number, not a repetitive dummy number.",
    };
  }

  // Check for dummy sequential patterns (e.g. 1234567890, 9876543210, 0123456789)
  if (
    mobileDigits === "1234567890" ||
    mobileDigits === "0123456789" ||
    mobileDigits === "9876543210" ||
    mobileDigits === "8765432109"
  ) {
    return {
      isValid: false,
      error: "Please enter a valid personal or hotel mobile number, not a placeholder sequence.",
    };
  }

  const formatted = `+91 ${mobileDigits.slice(0, 5)} ${mobileDigits.slice(5)}`;

  return {
    isValid: true,
    normalized: mobileDigits,
    formatted,
  };
}
