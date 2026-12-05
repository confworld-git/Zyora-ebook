import express from "express";
import {
  submitContact,
  getAllContacts,
  updateContact,
  deleteContact,
} from "../controller/contactController.js";

import { requireAdmin } from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/submit", submitContact);
router.get("/contactList", requireAdmin, getAllContacts);
router.put("/:id", requireAdmin, updateContact);
router.delete("/:id", requireAdmin, deleteContact);

export default router;
