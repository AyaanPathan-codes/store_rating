import * as authService from "../services/auth.service.js";

export const signup = async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
};

export const login = async (req, res) => {
  const result = await authService.login(req.body);
  res.json(result);
};

export const me = async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.json({ user });
};

export const updatePassword = async (req, res) => {
  await authService.updatePassword(req.user.id, req.body);
  res.json({ message: "Password updated successfully" });
};