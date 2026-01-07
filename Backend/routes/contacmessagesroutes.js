const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authmiddleware");
const { ContactUs } = require("../models");

// GET /api/contacts/all - Get all contact messages (admin)
router.get("/contacts/all", verifyToken, async (req, res) => {
    try {
        const contacts = await ContactUs.findAll({ order: [['createdAt', 'DESC']] });
        res.status(200).json(contacts);
    } catch (error) {
        console.error("Error fetching contacts:", error);
        res.status(500).json({ message: "Failed to fetch contact messages" });
    }
});

// PATCH /api/contacts/:contactId/status - Update contact message status
router.patch("/contacts/:contactId/status", verifyToken, async (req, res) => {
    try {
        const { contactId } = req.params;
        const { status } = req.body;

        const [count] = await ContactUs.update(
            { status },
            { where: { id: contactId } }
        );

        if (count === 0) {
            return res.status(404).json({ message: "Contact message not found" });
        }

        const updatedContact = await ContactUs.findByPk(contactId);
        res.status(200).json(updatedContact);
    } catch (error) {
        console.error("Error updating contact:", error);
        res.status(500).json({ message: "Failed to update contact status" });
    }
});

module.exports = router;
