
const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    priority: {
        type: String,
        enum: ["Low", "Medium", "High", "Critical"],
        default: "Medium"
    },

    status: {
        type: String,
        enum: ["Open", "In Progress", "Fixed"],
        default: "Open"
    },

    assignedTo: {
        type: String,
        default: "Unassigned"
    }

}, { timestamps: true });

module.exports = mongoose.model("Bug", bugSchema);
