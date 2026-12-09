import Contact from "../models/contact.js";
import mongoose from "mongoose";
import { contactAlertTemplate } from "../utils/contactAlertTemplate.js";

export const submitContact = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    const contact = await Contact.create({
      name,
      email,
      phone: phone || "Not provided",
      message,
    });
    contactAlertTemplate(name, email, phone, message);
    return res.status(201).json({
      success: true,
      message: "Your message has been submitted successfully!",
      data: contact,
    });
  } catch (error) {
    console.error("Contact submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit your message",
    });
  }
};

export const getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch contacts",
    });
  }
};

export const updateContact = async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (
    ![name, email, message].every(
      (value) => typeof value === "string" && value.trim(),
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email, and message are required",
    });
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid contact ID",
    });
  }

  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        email: email.trim(),
        phone:
          typeof phone === "string" && phone.trim()
            ? phone.trim()
            : "Not provided",
        message: message.trim(),
      },
      { new: true, runValidators: true },
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact updated successfully",
      data: contact,
    });
  } catch (error) {
    console.error("Error updating contact:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update contact",
    });
  }
};

export const deleteContact = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid contact ID",
    });
  }

  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
      data: contact,
    });
  } catch (error) {
    console.error("Error deleting contact:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete contact",
    });
  }
};
