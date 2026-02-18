const Organization = require("./organization.model");

// Create Organization
exports.createOrganization = async (req, res) => {
    try {
        const { name, email, phone, address } = req.body;

        // Use user's email from token if not provided in body
        const targetEmail = email || req.user.email;
        const normalizedEmail = targetEmail.toLowerCase().trim();

        // check email already exists (Only block if it belongs to someone else)
        if (normalizedEmail !== req.user.email) {
            const existingOrg = await Organization.findOne({ email: normalizedEmail });

            if (existingOrg) {
                return res.status(400).json({
                    message: "Organization with this email already exists"
                });
            }
        }

        // create new organization
        const organization = new Organization({
            name,
            email: normalizedEmail,
            phone,
            address
        });

        await organization.save();

        res.status(201).json({
            message: "Organization created successfully",
            data: organization
        });
    } catch (error) {
        res.status(500).json({
            message: "Error creating organization",
            error: error.message
        });
    }
};

// Get Admin's Organization
exports.getOrganizations = async (req, res) => {
    try {
        // Return all organizations associated with the user's email
        const organizations = await Organization.find({ email: req.user.email });

        res.status(200).json({
            message: "Organizations fetched successfully",
            results: organizations.length,
            data: organizations
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching organization",
            error: error.message
        });
    }
};

// Get Organization by ID (restricted to own org)
exports.getOrganizationById = async (req, res) => {
    try {
        const orgId = req.params.id;

        // Verify the requested ID matches the user's organization
        if (orgId !== req.user.organizationId.toString()) {
            return res.status(403).json({
                status: "failed",
                message: "You do not have permission to access another organization's data"
            });
        }

        const organization = await Organization.findById(orgId);

        if (!organization) {
            return res.status(404).json({
                status: "failed",
                message: "Organization not found"
            });
        }

        res.status(200).json({
            status: "success",
            data: organization
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// Update Organization (restricted to own org)
exports.updateOrganization = async (req, res) => {
    try {
        const orgId = req.params.id;
        const updateData = req.body;

        if (orgId !== req.user.organizationId.toString()) {
            return res.status(403).json({
                status: "failed",
                message: "You do not have permission to update another organization"
            });
        }

        const updatedOrg = await Organization.findByIdAndUpdate(
            orgId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            status: "success",
            message: "Organization updated successfully",
            data: updatedOrg
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};

// Delete Organization (restricted to own org)
exports.deleteOrganization = async (req, res) => {
    try {
        const orgId = req.params.id;

        if (orgId !== req.user.organizationId.toString()) {
            return res.status(403).json({
                status: "failed",
                message: "You do not have permission to delete another organization"
            });
        }

        const deletedOrg = await Organization.findByIdAndDelete(orgId);

        res.status(200).json({
            status: "success",
            message: "Organization deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: error.message
        });
    }
};
