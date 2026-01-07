const { User } = require("../../models");

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password', 'confirmPassword', 'verificationCode'] }
        });
        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Failed to fetch users" });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const deletedCount = await User.destroy({ where: { id: req.params.id } });
        if (deletedCount === 0) return res.status(404).json({ message: "User not found" });
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ message: "Failed to delete user" });
    }
};

exports.editUser = async (req, res) => {
    try {
        const [updatedCount] = await User.update(req.body, { where: { id: req.params.id } });
        if (updatedCount === 0) return res.status(404).json({ message: "User not found" });

        const updatedUser = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password', 'confirmPassword', 'verificationCode'] }
        });

        res.status(200).json({ message: "User updated successfully", user: updatedUser });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Failed to update user" });
    }
};

exports.changeUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const [updatedCount] = await User.update({ role }, { where: { id: req.params.id } });
        if (updatedCount === 0) return res.status(404).json({ message: "User not found" });

        const updatedUser = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password', 'confirmPassword', 'verificationCode'] }
        });

        res.status(200).json({ message: "User role updated successfully", user: updatedUser });
    } catch (error) {
        console.error("Error changing user role:", error);
        res.status(500).json({ message: "Failed to change user role" });
    }
};
