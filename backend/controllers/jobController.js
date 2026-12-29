
const Job = require("../models/Job");

// Get all jobs belonging to the logged-in user
const getJobs = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = { user: req.user.id };

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { company: searchRegex },
        { position: searchRegex },
        { location: searchRegex },
      ];
    }

    const jobs = await Job.find(filter).sort({
      applicationDate: -1,
    });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve job applications",
    });
  }
};

// Create a job application
const createJob = async (req, res) => {
  try {
    const {
      company,
      position,
      location,
      jobType,
      status,
      applicationDate,
      jobUrl,
      notes,
    } = req.body;

    if (
      typeof company !== "string" ||
      !company.trim() ||
      typeof position !== "string" ||
      !position.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and position are required",
      });
    }

    const job = await Job.create({
      user: req.user.id,
      company: company.trim(),
      position: position.trim(),
      location,
      jobType,
      status,
      applicationDate,
      jobUrl,
      notes,
    });

    return res.status(201).json({
      success: true,
      message: "Job application created successfully",
      job,
    });
  } catch (error) {
    console.error("Create job error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Unable to create job application. Check the submitted details.",
    });
  }
};

// Update a job application
const updateJob = async (req, res) => {
  try {
    const allowedFields = [
      "company",
      "position",
      "location",
      "jobType",
      "status",
      "applicationDate",
      "jobUrl",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      (updates.company !== undefined &&
        (typeof updates.company !== "string" || !updates.company.trim())) ||
      (updates.position !== undefined &&
        (typeof updates.position !== "string" || !updates.position.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Company and position cannot be empty",
      });
    }

    if (updates.company) updates.company = updates.company.trim();
    if (updates.position) updates.position = updates.position.trim();

    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job application updated successfully",
      job,
    });
  } catch (error) {
    console.error("Update job error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Unable to update job application. Check the submitted details.",
    });
  }
};

// Delete a job application
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job application not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job application deleted successfully",
    });
  } catch (error) {
    console.error("Delete job error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Invalid job application ID",
    });
  }
};

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const stats = await Job.aggregate([
      {
        $match: {
          user: require("mongoose").Types.ObjectId.createFromHexString(
            req.user.id
          ),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const dashboard = {
      total: 0,
      applied: 0,
      interview: 0,
      assessment: 0,
      selected: 0,
      rejected: 0,
    };

    stats.forEach((item) => {
      dashboard.total += item.count;
      dashboard[item._id.toLowerCase()] = item.count;
    });

    return res.status(200).json({
      success: true,
      stats: dashboard,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics",
    });
  }
};

module.exports = {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getDashboardStats,
};
