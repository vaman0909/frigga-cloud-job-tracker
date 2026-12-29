
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getDashboardStats,
} = require("../controllers/jobController");

router.use(protect);

router.get("/stats", getDashboardStats);
router.route("/")
  .get(getJobs)
  .post(createJob);

router.route("/:id")
  .put(updateJob)
  .delete(deleteJob);

module.exports = router;
