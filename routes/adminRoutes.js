import express from "express";
import {
  getAdminOverview,
  getAdminUsers,
  updateUserRole,
  approveAgronomist,
  deleteUser,
  claimAdminRole,
  getAdminAdvisoryRules,
  createAdminAdvisoryRule,
  updateAdminAdvisoryRule,
  deleteAdminAdvisoryRule,
  getAdminCommunity,
  deleteAdminCommunityPost,
  getAdminGeneralTasks,
  createAdminGeneralTask,
  updateAdminGeneralTask,
  deleteAdminGeneralTask,
} from "../controllers/adminController.js";
import {
  protect,
  requireAdmin,
  requireAgronomistOrAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Allow authenticated user to claim admin role with key for demo/onboarding
router.post("/claim-admin", protect, claimAdminRole);

// All subsequent user/overview/community routes require active Admin privileges
router.get("/overview", protect, requireAdmin, getAdminOverview);
router.get("/users", protect, requireAdmin, getAdminUsers);
router.patch("/users/:id/role", protect, requireAdmin, updateUserRole);
router.patch("/users/:id/approve-agronomist", protect, requireAdmin, approveAgronomist);
router.delete("/users/:id", protect, requireAdmin, deleteUser);

// Agronomic Advisory Rules Management (Approved Agronomist & Admin)
router.get("/advisory-rules", protect, requireAgronomistOrAdmin, getAdminAdvisoryRules);
router.post("/advisory-rules", protect, requireAgronomistOrAdmin, createAdminAdvisoryRule);
router.put("/advisory-rules/:id", protect, requireAgronomistOrAdmin, updateAdminAdvisoryRule);
router.delete("/advisory-rules/:id", protect, requireAgronomistOrAdmin, deleteAdminAdvisoryRule);

// General Crop Tasks Management (Approved Agronomist & Admin)
router.get("/general-tasks", protect, requireAgronomistOrAdmin, getAdminGeneralTasks);
router.post("/general-tasks", protect, requireAgronomistOrAdmin, createAdminGeneralTask);
router.put("/general-tasks/:id", protect, requireAgronomistOrAdmin, updateAdminGeneralTask);
router.delete("/general-tasks/:id", protect, requireAgronomistOrAdmin, deleteAdminGeneralTask);

// Community Discussions Moderation
router.get("/community", protect, requireAdmin, getAdminCommunity);
router.delete("/community/:id", protect, requireAdmin, deleteAdminCommunityPost);

export default router;
