
const express = require("express");
const router = express.Router();

const Bug = require("../models/Bug");

// 1. Add a new bug
router.post("/", async (req, res) => {
    try {
        const bug = new Bug(req.body);
        const savedBug = await bug.save();

        res.status(201).json(savedBug);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. Get all bugs
router.get("/", async (req, res) => {
    try {
        const bugs = await Bug.find().sort({ createdAt: -1 });

        res.status(200).json(bugs);
    } catch (error) {
        console.error("GET BUGS ERROR:", error);

        res.status(500).json({
            message: error.message
        });
    }
});

// 3. Get one bug by ID
router.get("/:id", async (req, res) => {
    try {
        const bug = await Bug.findById(req.params.id);

        if (!bug) {
            return res.status(404).json({
                message: "Bug not found"
            });
        }

        res.status(200).json(bug);
    } catch (error) {
        res.status(400).json({
            message: "Invalid bug ID"
        });
    }
});

// 4. Update a bug
router.put("/:id", async (req, res) => {
    try {
        const bug = await Bug.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!bug) {
            return res.status(404).json({
                message: "Bug not found"
            });
        }

        res.status(200).json(bug);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 5. Delete a bug
router.delete("/:id", async (req, res) => {
    try {
        const bug = await Bug.findByIdAndDelete(req.params.id);

        if (!bug) {
            return res.status(404).json({
                message: "Bug not found"
            });
        }

        res.status(200).json({
            message: "Bug deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid bug ID"
        });
    }
});

module.exports = router;
