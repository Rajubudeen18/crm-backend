const { validationResult } = require("express-validator");

/**
 * Middleware to check for validation errors
 * Should be placed after the validation rules and before the controller
 */
exports.validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            status: "failed",
            errors: errors.array().map(err => ({
                field: err.path,
                message: err.msg
            }))
        });
    }
    next();
};
