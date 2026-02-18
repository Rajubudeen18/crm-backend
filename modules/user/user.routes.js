const express = require("express");
const router = express.Router();
const userController = require("./user.controller");
const { authMiddleware, roleMiddleware } = require("../../middleware/authMiddleware");
const { body, param } = require("express-validator");
const { validate } = require("../../middleware/validator");

// User validation
const userUpdateValidation = [
    body("name").optional().notEmpty().withMessage("Name cannot be empty").trim().escape(),
    body("email").optional().isEmail().withMessage("Provide a valid email").normalizeEmail(),
    body("role").optional().isIn(["admin", "staff"]).withMessage("Invalid role"),
    validate
];

const idParamValidation = [
    param("id").isMongoId().withMessage("Invalid ID format"),
    validate
];

// Protect all routes with authMiddleware
router.use(authMiddleware);

router.get("/", userController.getUsers);
router.get("/:id", idParamValidation, userController.getUserById);
router.put("/:id", [...idParamValidation, ...userUpdateValidation], userController.updateUser);
router.delete("/:id", [roleMiddleware("admin"), ...idParamValidation], userController.deleteUser);

module.exports = router;
