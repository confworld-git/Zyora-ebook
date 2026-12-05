import express from "express";
import {
  submitContact,
  getAllContacts,
  updateContact,
  deleteContact,
} from "../controller/contactController.js";
import {
  requireAdmin,
  requireTrustedOrigin,
} from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/submit", submitContact);
router.get("/contactList", requireAdmin, getAllContacts);
router.put("/:id", requireTrustedOrigin, requireAdmin, updateContact);
router.delete("/:id", requireTrustedOrigin, requireAdmin, deleteContact);

export default router;