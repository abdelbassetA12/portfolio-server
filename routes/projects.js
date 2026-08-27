const router = require("express").Router();
const { Readable } = require("stream");

const Project = require("../models/Project");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");

// =====================================================
// UPLOAD BUFFER TO CLOUDINARY
// =====================================================

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "projects",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
};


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















// =====================================================
// CREATE PROJECT
// =====================================================

router.post(
  "/",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        title,
        category,
        description,
        url,
      } = req.body;

      if (!title || !category) {
        return res.status(400).json({
          error: "Title and category are required",
        });
      }

      // -----------------------------
      // TAGS
      // -----------------------------

      let tags = [];

      if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      } else if (req.body.tags) {
        tags = [req.body.tags];
      }

      // -----------------------------
      // IMAGE
      // -----------------------------

      let imageUrl = "";

      if (req.file) {
        const result = await uploadToCloudinary(
          req.file.buffer
        );

        imageUrl = result.secure_url;
      }

      // -----------------------------
      // CREATE
      // -----------------------------

      const project = await Project.create({
        user: req.user.id,
        title,
        category,
        description: description || "",
        image: imageUrl,
        url: url || "",
        tags,
      });

      res.status(201).json(project);
    } catch (err) {
      console.error("CREATE PROJECT ERROR:", err);

      res.status(500).json({
        error: err.message,
      });
    }
  }
);

// =====================================================
// UPDATE PROJECT
// =====================================================

router.put(
  "/:id",
  auth,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        title,
        category,
        description,
        url,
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

      // -----------------------------
      // TAGS
      // -----------------------------

      let tags = [];

      if (Array.isArray(req.body.tags)) {
        tags = req.body.tags;
      } else if (req.body.tags) {
        tags = [req.body.tags];
      }

      // -----------------------------
      // UPDATE IMAGE ONLY IF NEW ONE
      // -----------------------------

      if (req.file) {
        const result = await uploadToCloudinary(
          req.file.buffer
        );

        project.image = result.secure_url;
      }

      // -----------------------------
      // UPDATE DATA
      // -----------------------------

      project.title = title;
      project.category = category;
      project.description = description || "";
      project.url = url || "";
      project.tags = tags;

      await project.save();

      res.json(project);
    } catch (err) {
      console.error("UPDATE PROJECT ERROR:", err);

      res.status(500).json({
        error: err.message,
      });
    }
  }
);
/*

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
});*/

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