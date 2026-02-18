const express = require("express");
const router = express.Router();
const customerController = require("./customer.controller");
const { authMiddleware } = require("../../middleware/authMiddleware");
const { body, param } = require("express-validator");
const { validate } = require("../../middleware/validator");

// Customer validation
const customerValidation = [
    body("name").notEmpty().withMessage("Customer name is required").trim().escape(),
    body("email").isEmail().withMessage("Provide a valid email").normalizeEmail(),
    body("phone").notEmpty().withMessage("Phone number is required").trim().escape(),
    body("address").optional().trim().escape(),
    validate
];

const customerUpdateValidation = [
    body("name").optional().notEmpty().withMessage("Name cannot be empty").trim().escape(),
    body("email").optional().isEmail().withMessage("Provide a valid email").normalizeEmail(),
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

// Create Customer
router.post("/create", customerValidation, customerController.createCustomer);

// Get All Customers
router.get("/", customerController.getCustomers);
router.get("/:id", idParamValidation, customerController.getCustomerById);
router.put("/:id", [...idParamValidation, ...customerUpdateValidation], customerController.updateCustomer);
router.delete("/:id", idParamValidation, customerController.deleteCustomer);

module.exports = router;
