const express = require("express");
const router = express.Router();
const authController = require("./auth.controller");
const User = require("../user/user.model");
const { body } = require("express-validator");
const { validate } = require("../../middleware/validator");

// Registration validation
const registerValidation = [
    body("name").notEmpty().withMessage("Name is required").trim(),
    body("email")
        .isEmail().withMessage("Provide a valid email")
        .normalizeEmail()
        .custom(async (value) => {
            const user = await User.findOne({ email: value });
            if (user) {
                throw new Error("E-mail already in use");
            }
        }),
    body("password")
        .isStrongPassword({
            minLength: 6,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1
        })
        .withMessage("Password must be at least 6 characters and contain at least one uppercase letter, one number, and one symbol"),
    body("organizationName").notEmpty().withMessage("Organization name is required").trim(),
    validate
];

// Login validation
const loginValidation = [
    body("email").isEmail().withMessage("Provide a valid email").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
    validate
];

// Routes
router.post("/register", registerValidation, authController.register);
router.post("/login", loginValidation, authController.login);

module.exports = router;
