const User = require("./user.model");

// GET all users for the organization
exports.getUsers = async (req, res) => {
    try {
        // Restricted to users from the same organization as the loggen-in user
        const users = await User.find({ organizationId: req.user.organizationId }).select("-password");

        res.status(200).json({
            status: "success",
            results: users.length,
            data: {
                users
            }
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// GET user by ID (restricted to same organization)
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.id,
            organizationId: req.user.organizationId
        })
            .select("-password")
            .populate("organizationId");

        if (!user) {
            return res.status(404).json({
                status: "failed",
                message: "User not found or you don't have permission"
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                user
            }
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// UPDATE user
exports.updateUser = async (req, res) => {
    try {
        const { name, email, role } = req.body;

        // Ensure we don't accidentally update the password here (separate route usually better)
        // Restricted to same organization
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.params.id, organizationId: req.user.organizationId },
            { name, email, role },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                status: "failed",
                message: "User not found or you don't have permission"
            });
        }

        res.status(200).json({
            status: "success",
            data: {
                user: updatedUser
            }
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// DELETE user
exports.deleteUser = async (req, res) => {
    try {
        // Staff cannot delete users, or limit deletion of self? 
        // For now, allow deletion if in same org
        const user = await User.findOneAndDelete({
            _id: req.params.id,
            organizationId: req.user.organizationId
        });

        if (!user) {
            return res.status(404).json({
                status: "failed",
                message: "User not found or you don't have permission"
            });
        }

        res.status(204).json({
            status: "success",
            data: null
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};
