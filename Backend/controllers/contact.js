const { ContactUs } = require('../models');

exports.submitContactForm = async (req, res) => {
  try {
    const { firstName, lastName, phone, email, message } = req.body;

    const newContact = await ContactUs.create({
      firstName,
      lastName,
      phone,
      email,
      message
    });

    res.status(201).json({ message: "Contact form submitted successfully", contact: newContact });
  } catch (error) {
    console.error("Error submitting contact form:", error);
    res.status(500).json({ message: error.message });
  }
};
