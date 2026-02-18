const express = require("express");
const router = express.Router();
const organizationController = require("./organization.controller");
const Organization = require("./organization.model");
const { authMiddleware } = require("../../middleware/authMiddleware");
const { body, param } = require("express-validator");
const { validate } = require("../../middleware/validator");

// Organization validation
const organizationCreateValidation = [
    body("name").notEmpty().withMessage("Organization name is required").trim().escape(),
    body("email")
        .optional()
        .isEmail().withMessage("Provide a valid email")
        .normalizeEmail()
        .custom(async (value, { req }) => {
            if (!value) return true;
            // Allow if it's the user's own email, otherwise check if it belongs to another organization
            if (value !== req.user.email) {
                const org = await Organization.findOne({ email: value });
                if (org) {
                    throw new Error("Organization with this email already exists");
                }
            }
        }),
    body("phone").notEmpty().withMessage("Phone number is required").trim().escape(),
    body("address").optional().trim().escape(),
    validate
];

const organizationUpdateValidation = [
    body("name").optional().notEmpty().withMessage("Name cannot be empty").trim().escape(),
    body("email")
        .optional()
        .isEmail().withMessage("Provide a valid email")
        .normalizeEmail()
        .custom(async (value, { req }) => {
            const org = await Organization.findOne({ email: value });
            if (org && org._id.toString() !== req.params.id) {
                throw new Error("Email is already taken by another organization");
            }
        }),
    body("phone").optional().notEmpty().withMessage("Phone number cannot be empty").trim().escape(),
    body("address").optional().trim().escape(),
    validate
];

const idParamValidation = [
    param("id").isMongoId().withMessage("Invalid ID format"),
    validate
];

// Protect all routes
router.use(authMiddleware);

// Create Organization
router.post("/create", organizationCreateValidation, organizationController.createOrganization);

// Get All Organizations
router.get("/", organizationController.getOrganizations);

// Get Organization by ID
router.get("/:id", idParamValidation, organizationController.getOrganizationById);

// Update Organization
router.put("/:id", [...idParamValidation, ...organizationUpdateValidation], organizationController.updateOrganization);

// Delete Organization
router.delete("/:id", idParamValidation, organizationController.deleteOrganization);

module.exports = router;
