import { z } from "zod";
import { nameField, emailField, addressField, passwordField } from "./common.js";

export const signupSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  password: passwordField,
});

export const loginSchema = z.object({
  email: emailField,
  // no strength rules on login, we only compare against the stored hash
  password: z.string().min(1, "Password is required"),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordField,
});