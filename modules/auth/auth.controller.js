const User = require("../user/user.model");
const Organization = require("../organization/organization.model");
const jwt = require("jsonwebtoken");

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || "your_super_secret_jwt_key_12345", {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password, organizationName, phone, address } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        // 1. Check if user already exists
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({
                status: "failed",
                message: "User with this email already exists"
            });
        }

        // 2. Create Organization
        const organization = new Organization({
            name: organizationName,
            email: normalizedEmail,
            phone: phone,
            address: address
        });
        await organization.save();

        // 3. Create Admin User
        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            role: "admin",
            organizationId: organization._id
        });

        // 4. Return success
        const token = signToken(user._id);

        // Hide password from output
        user.password = undefined;

        res.status(201).json({
            status: "success",
            message: "Organization and Admin registered successfully",
            token,
            data: {
                user
            }
        });

    } catch (error) {
        // Handle MongoDB duplicate key error (code 11000)
        if (error.code === 11000) {
            return res.status(400).json({
                status: "failed",
                message: "User with this email already exists"
            });
        }

        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: "failed",
                message: "Please provide email and password"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({ email: normalizedEmail }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                status: "failed",
                message: "Incorrect email or password"
            });
        }

        const token = signToken(user._id);

        user.password = undefined;

        res.status(200).json({
            status: "success",
            token,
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
