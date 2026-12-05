import express from "express";
import {
  submitContact,
  getAllContacts,
  updateContact,
  deleteContact,
} from "../controller/contactController.js";

const router = express.Router();

router.post("/submit", submitContact);
router.get("/contactList",  getAllContacts);
router.put("/:id", updateContact);
router.delete("/:id", deleteContact);

export default router;
