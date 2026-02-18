const Customer = require("./customer.model");


// Create Customer
exports.createCustomer = async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        // check email already exists (globally or per org? Usually globally for unique emails)
        const existingCustomer = await Customer.findOne({ email });

        if (existingCustomer) {
            return res.status(400).json({
                message: "Customer with this email already exists"
            });
        }

        // create new customer
        const customer = new Customer({
            name,
            email,
            phone,
            address,
            organizationId: req.user.organizationId // Automatically attach org ID
        });

        await customer.save();

        res.status(201).json({
            message: "Customer created successfully",
            data: customer
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating customer",
            error: error.message
        });
    }
};

// Get All Customers for the Organization
exports.getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find({ organizationId: req.user.organizationId });
        res.status(200).json({
            message: "Customers fetched successfully",
            data: customers
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching customers",
            error: error.message
        });
    }
};

// Get Customer by ID (Organization restricted)
exports.getCustomerById = async (req, res) => {
    try {
        const customerId = req.params.id;
        const customer = await Customer.findOne({
            _id: customerId,
            organizationId: req.user.organizationId
        });

        if (!customer) {
            return res.status(404).json({
                status: "failed",
                message: "Customer not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: customer
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// UPDATE CUSTOMER (Organization restricted)
exports.updateCustomer = async (req, res) => {
    try {
        const customerId = req.params.id;
        const updateData = req.body;

        const updatedCustomer = await Customer.findOneAndUpdate(
            { _id: customerId, organizationId: req.user.organizationId },
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedCustomer) {
            return res.status(404).json({
                status: "failed",
                message: "Customer not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Customer updated successfully",
            data: updatedCustomer
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// DELETE CUSTOMER (Organization restricted)
exports.deleteCustomer = async (req, res) => {
    try {
        const id = req.params.id;
        const deletedCustomer = await Customer.findOneAndDelete({
            _id: id,
            organizationId: req.user.organizationId
        });

        if (!deletedCustomer) {
            return res.status(404).json({
                status: "failed",
                message: "Customer not found"
            });
        }

        res.status(200).json({
            status: "success",
            message: "Customer deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};
