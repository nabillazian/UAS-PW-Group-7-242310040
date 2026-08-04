const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const role = require("../middleware/role");
const uploadErrorHandler = require("../middleware/upload");

const authController = require("../controllers/authController");
const surveyController = require("../controllers/surveyController");
const employeeController = require("../controllers/employeeController");
const complaintController = require("../controllers/complaintController");
const questionnaireController = require("../controllers/questionnaireController");
const reportController = require("../controllers/reportController");
const profileController = require("../controllers/profileController");

router.post("/auth/login", authController.login);
router.get("/test", (req, res) => res.json({ message: "Server is running!" }));

router.use(auth);

const hrOnly = role("hr", "admin");

router.get("/survey/status/:employee_id", surveyController.checkStatus);
router.post("/survey/submit", surveyController.submit);

// Dashboard & Reports
router.get("/dashboard", reportController.dashboard);
router.get("/reports", reportController.monthlyReport);

router.get("/employees", hrOnly, employeeController.getAll);
router.post("/employees", hrOnly, employeeController.create);
router.put("/employees/:id", hrOnly, employeeController.update);
router.delete("/employees/:id", hrOnly, employeeController.delete);
router.put("/employees/:id/name", hrOnly, employeeController.updateName);
router.get(
  "/employees/:id/detail",
  hrOnly,
  employeeController.getEmployeeDetail,
);

// Profile
router.put("/profile/:id", profileController.updateProfile);
router.post(
  "/employees/:id/upload",
  profileController.uploadSingle,
  profileController.uploadProfilePicture,
  uploadErrorHandler,
);

// Complaint
router.get("/complaints", hrOnly, complaintController.getAll);
router.post("/complaints", complaintController.create);
router.put("/complaints/:id/status", hrOnly, complaintController.updateStatus);

// Questionnaire
router.get("/questionnaires", auth, questionnaireController.getAll);
router.post("/questionnaires", hrOnly, questionnaireController.create);
router.put("/questionnaires/:id", hrOnly, questionnaireController.update);
router.delete("/questionnaires/:id", hrOnly, questionnaireController.delete);

module.exports = router;
