import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
} from "./auth.service.js";

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({ status: "success", data: user });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const data = await loginUser(req.body);
    res.json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}

export async function profile(req, res, next) {
  try {
    const user = await getProfile(req.user.id);
    res.json({ status: "success", data: user });
  } catch (err) {
    next(err);
  }
}

export async function editProfile(req, res, next) {
  try {
    const user = await updateProfile(req.user.id, req.body);
    res.json({ status: "success", data: user });
  } catch (err) {
    next(err);
  }
}
