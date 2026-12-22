import { z } from "zod";

export const signupSchema = z
    .object({
        name: z.string().trim().min(2, "Name is too short"),
        email: z.string().trim().email("Enter a valid email address"),
        phone: z.string().trim().optional().or(z.literal("")),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string()
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"]
    });

export const signinSchema = z.object({
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(1, "Password is required")
});

export const forgotPasswordSchema = z.object({
    email: z.string().trim().email("Enter a valid email address")
});

export const resetPasswordSchema = z.object({
    password: z.string().min(8, "Password must be at least 8 characters")
});
