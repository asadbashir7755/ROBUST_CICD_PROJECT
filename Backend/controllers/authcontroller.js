const { User } = require("../models");
const jwt = require("jsonwebtoken");
const { generateTokens } = require("../utils/generatetoken");
const nodemailer = require("nodemailer");
const { sendEmail } = require("../utils/mailer");

exports.register = async (req, res) => {
    try {
        const { name, username, email, phone, country, countryCode, password, confirmPassword } = req.body;

        let user = await User.findOne({ where: { email } });
        if (user) return res.status(400).json({ message: "User already exists" });

        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

        user = await User.create({
            name,
            username,
            email,
            phone,
            country,
            countryCode,
            password,
            confirmPassword,
            verificationCode,
            isVerified: false
        });

        // Print code to console for easy access if email fails
        console.log(`\n==================================================`);
        console.log(`VERIFICATION CODE FOR ${user.email}: ${verificationCode}`);
        console.log(`==================================================\n`);

        try {
            await sendEmail(
                user.email,
                'Email Verification - Furnished Home Rental',
                `Welcome to Furnished Home Rental! Your verification code is: ${verificationCode}`
            );
        } catch (mailError) {
            console.error("Email delivery failed, but user was created. Code logged above.");
        }

        res.status(201).json({ message: "User registered successfully. Please check your email for verification code." });

    } catch (error) {
        console.error("Error during registration:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(400).json({ message: "Invalid credentials" });
        if (!user.password) return res.status(400).json({ message: "Please login with Google or reset your password" });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const { accessToken, refreshToken } = generateTokens(user.id);

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        };

        res.cookie("accessToken", accessToken, cookieOptions);
        res.cookie("refreshToken", refreshToken, cookieOptions);

        res.json({
            accessToken,
            user: {
                id: user.id,
                _id: user.id,
                username: user.username,
                role: user.role,
                verificationstatus: user.isVerified
            }
        });
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.refreshToken = (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(403).json({ message: "Unauthorized" });

        jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: "Invalid refresh token" });
            }

            const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.userId);

            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            };

            res.cookie("accessToken", accessToken, cookieOptions);
            res.cookie("refreshToken", newRefreshToken, cookieOptions);

            res.json({ accessToken });
        });
    } catch (error) {
        console.error("refresh token error", error)
        res.status(500).json({ message: error.message });
    }
};

exports.logout = (req, res) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
    };
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    const finalize = () => {
        res.clearCookie("connect.sid", { path: "/" });
        return res.json({ message: "Logged out successfully" });
    };

    if (req.session) {
        if (req.session.passport && typeof req.logout === 'function') {
            req.logout((err) => {
                if (err) console.error("Passport logout error:", err);
                req.session.destroy((destroyErr) => {
                    if (destroyErr) console.error("Session destruction error:", destroyErr);
                    finalize();
                });
            });
        } else {
            req.session.destroy((err) => {
                if (err) console.error("Session destruction error:", err);
                finalize();
            });
        }
    } else {
        finalize();
    }
};

exports.profile = async (req, res) => {
    try {
        const userId = parseInt(req.user.userId);
        if (isNaN(userId)) {
            return res.status(401).json({ message: "Invalid session. Please login again." });
        }
        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password', 'confirmPassword', 'verificationCode'] }
        });
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            message: "Welcome to your profile",
            user: { ...user.toJSON(), _id: user.id },
        });
    } catch (error) {
        console.error("Error fetching user profile:", error);
        res.status(500).json({ message: error.message });
    }
};

exports.sendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: "User not found" });

        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.verificationCode = verificationCode;
        await user.save();

        // Print code to console
        console.log(`\n==================================================`);
        console.log(`RESENT VERIFICATION CODE FOR ${user.email}: ${verificationCode}`);
        console.log(`==================================================\n`);

        try {
            await sendEmail(
                user.email,
                'Verification Code',
                `Code: ${verificationCode}`
            );
        } catch (mailError) {
            console.error("Resend email failed. Code logged above.");
        }

        res.status(200).json({ message: "Verification email sent successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.verifyEmail = async (req, res) => {
    try {
        const { email, verificationCode } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user) return res.status(404).json({ message: "User not found" });
        if (user.verificationCode !== verificationCode) return res.status(400).json({ message: "Invalid verification code" });

        user.isVerified = true;
        user.verificationCode = null; // Clear code
        await user.save();

        res.status(200).json({ message: "Email verified successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAuthenticatedUser = async (req, res) => {
    try {
        const userId = parseInt(req.user.userId);
        if (isNaN(userId)) {
            return res.status(401).json({ message: "Invalid session. Please login again." });
        }
        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password', 'confirmPassword', 'verificationCode'] }
        });
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.sendForgotPasswordEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) return res.status(404).json({ message: "User not found" });

        const resetToken = jwt.sign({ userId: user.id }, process.env.JWT_RESET_PASSWORD_SECRET, { expiresIn: '1h' });
        const resetLink = `${process.env.FRONTEND_URL}/resetpassword?token=${resetToken}`;

        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Password Reset',
            text: `Reset link: ${resetLink}`
        };
        transporter.sendMail(mailOptions);

        res.status(200).json({ message: "Password reset email sent successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        const decoded = jwt.verify(token, process.env.JWT_RESET_PASSWORD_SECRET);

        const user = await User.findByPk(decoded.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.password = await require('bcryptjs').hash(newPassword, 10);
        await user.save();

        res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = parseInt(req.user.userId);
        if (isNaN(userId)) {
            return res.status(401).json({ message: "Invalid session. Please login again." });
        }
        // Postgres update returns [count, row] (if returning is true)
        const [updatedCount] = await User.update(req.body, {
            where: { id: userId }
        });

        // Fetch fresh
        const user = await User.findByPk(userId, { attributes: { exclude: ['password'] } });

        res.json({ message: "Profile updated successfully", user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
