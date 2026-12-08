import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "user" | "admin" | "hotelier";
      phone?: string;
      hotelId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    role?: "user" | "admin" | "hotelier";
    phone?: string;
    hotelId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "user" | "admin" | "hotelier";
    phone?: string;
    hotelId?: string;
  }
}
