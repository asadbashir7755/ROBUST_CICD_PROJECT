const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Verify connection configuration
transporter.verify(function (error, success) {
    if (error) {
        console.error("[MAILER] SMTP Connection Error:", error.message);
    } else {
        console.log("[MAILER] SMTP Server is ready to take our messages");
    }
});

const sendEmail = async (to, subject, text) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject,
        text,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[MAILER] Email sent to ${to}: ${info.response}`);
        return info;
    } catch (error) {
        console.error(`[MAILER] Error sending email to ${to}:`, error.message);
        throw error;
    }
};

module.exports = { sendEmail };
