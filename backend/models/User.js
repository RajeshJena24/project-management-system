import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required:true,
    },
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true
    },
    role:{
        type: String,
        required: true,
        enum: ['pending','admin', 'project-manager', 'developer'],
        default:'pending'
    },
    avatar: {
        type:String,
        default:""
    },
    projectManaged: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project" // name of your project model
    }],
    projectAssigned: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project"
    }]
},
{
    timestamps:true
})

const User = new mongoose.model("User",userSchema);
export default User;