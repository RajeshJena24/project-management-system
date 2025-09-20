import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Project name is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    projectManager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    members: [ 
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }
    ],
    tasks: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Task',
        }
    ],
    submissions: [
        {
            filename: String,           // original file name (e.g. myproject.zip)
            filepath: String,           // server path (e.g. uploads/12345678.zip)
            submittedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User'
            },
            submittedAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
    status: {
        type: String,
        enum: ["pending", "in-progress", "completed"],
        default: "Pending"
    }
}, {
    timestamps: true,
});

const Project = mongoose.model('Project', projectSchema);
export default Project;
