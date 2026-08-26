const router = require("express").Router();

const Project = require("../models/Project");
const auth = require("../middleware/auth");

// =========================
// GET MY PROJECTS
// =========================
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});
/*
 router.get("/",  async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});
*/
// =========================
// GET SINGLE PROJECT
// =========================

router.get("/:id" , async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    res.json(project);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// =========================
// CREATE PROJECT
// =========================

router.post("/", auth, async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      image,
      url,
      tags,
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({
        error: "Title and category are required",
      });
    }

    const project = await Project.create({
      user: req.user.id,

      title,
      category,
      description: description || "",
      image: image || "",
      url: url || "",

      tags: Array.isArray(tags) ? tags : [],
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// =========================
// UPDATE PROJECT
// =========================

router.put("/:id", auth, async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      image,
      url,
      tags,
    } = req.body;

    const project = await Project.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    project.title = title;
    project.category = category;
    project.description = description || "";
    project.image = image || "";
    project.url = url || "";
    project.tags = Array.isArray(tags) ? tags : [];

    await project.save();

    res.json(project);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// =========================
// DELETE PROJECT
// =========================

router.delete("/:id", auth, async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!project) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    res.json({
      message: "Project deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;