import express from 'express'
import User from '../models/User.js';
import {compare, genSalt, hash} from 'bcrypt'
import { generateToken } from '../utils/authToken.js';
import Project from '../models/Project.js';

export const signup = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all the fields" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const exist = await User.findOne({ email });
    if (exist) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const salt = await genSalt(10);
    const hashedPassword = await hash(password, salt);

    // ✅ Avatar: If user uploads an image → Cloudinary URL
    // Otherwise → DiceBear initials avatar
    let avatarUrl;
    if (req.file && req.file.path) {
      avatarUrl = req.file.path; // Cloudinary auto-uploads
    } else {
      avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`;
    }

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      avatar: avatarUrl,
    });

    await newUser.save();

    // ✅ Generate token and send cookie
    generateToken(newUser._id, res);

    return res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      avatar: newUser.avatar,
    });
  } catch (error) {
    console.error("❌ Error in user signup:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


export const login = async (req,res) => {
    const {email, password} = req.body;

    try {
        if(!email || !password) {
            return res.status(400).json({message:"Please fill all credentials"});
        }
        const user = await User.findOne({email});
        if(!user) {
            return res.status(400).json({message:"Invalid credentials"});
        }
        const passwordCheck = await compare(password, user.password);
        if(!passwordCheck) {
            return res.status(400).json({message:"Invalid credentials"});
        }
        await generateToken(user._id,res)
        return res.status(200).json({
             _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            avatar:user.avatar
        })
    }
    catch(error) {
        console.log("Error in login: ",error.message);
        return res.status(500).json({message:"Internal Server Error"});
    }
}

export const logout = async(req,res) => {
    try {
        res.cookie("jwt", "", {maxAge: 0});
        return res.status(200).json({message: "Logout Successfully"});
    }
    catch(error) {
        console.log("Error in logout Controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"})
    }
}

export const getAllDeveloper = async(req,res) => {
    try {
        const developer = await User.find({ role: 'developer' }).select('-password');
        return res.status(200).json(developer);
    }
    catch(error) {
        console.log("Error in getAllDeveloper controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

export const updateAuthDetails = async(req, res) => {
    try {
        const {name, email} = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);

        if(!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if(name) {
            user.name = name;
        }

        if(email) {

            const existingUser = await User.findOne({ email, _id: {$ne: userId}});
            if(existingUser) {
                return res.status(400).json({ message: "Email already in use"})
            }
            user.email = email;
        }

        if(req.file) {
            user.avatar = req.file.path;
        }

        await user.save();

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar
        })
    }
    catch(error) {
        console.log("Error in updateAuthDetails: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}


export const getAllUser = async(req,res) => {
    try {
        const user = await User.find({role: {$in: ['developer', 'project-manager','pending'] }}).select('-password');
        return res.status(200).json(user);
    }
    catch(error) {  
        console.log("Error in getAllUser controller: ", error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

export const getUserById = async(req,res) => {
    try {
        const userId = req.params.id;

        if(!userId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({message: 'Invalid user ID format'});
        }

        const user = await User.findById(userId).select('-password');
        if(!user) {
            return res.status(404).json({message: "User not found"});
        }
        return res.status(200).json(user)
    }
    catch(error) {
        console.log("Error fetching user By ID: ", error.message)
        return res.status(500).json({message: "Server error"});
    }
}

export const getLoggedInUser = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await User.findById(req.user._id).select("-password"); // fetch from DB
    return res.status(200).json(user);
  } catch (error) {
    console.log("Error in getLoggedInUser controller:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


export const removeUser = async (req,res) => {
    try {
        const deleteUser = await User.findByIdAndDelete(req.params.id);
        if(!deleteUser) {
            return res.status(400).json({message: "User not found"})
        }
        return res.status(200).json({message:"User Deleted Successfully"});
    }
    catch(error) {
        console.log("Error in remove user controller: ", error.message);
        return res.status(500).json({message:"Internal Server Error"});
    }
}

export const assignUserRole = async (req,res) => {
    try {
        const {userId, role} = req.body;

        if(!userId || !role) {
            return res.status(400).json({message: "Use Id and role are required"});
        }

        const validRoles = ["project-manager", "developer"];
        if(!validRoles.includes(role.toLowerCase())) {
            return res.status(400).json({message: "Invalid role"});
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId, {role: role.toLowerCase()},
            {new: true}
        ).select("-password");

        if(!updatedUser) {
            return res.status(404).json({message: "user not found"});
        }

        return res.status(200).json({message: "Role assigned successfully", user: updatedUser});
    }
    catch(error) {
        console.log("Error in assigning role controller: ",error.message);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

export const getUserDetails = async (req, res) => {
    try {
        const userId = req.params.id;

        // Validate ObjectId format
        if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({ message: "Invalid user ID format" });
        }

        // Fetch user without password
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        let projects = [];

        if (user.role === "project-manager") {
            // Get projects where they are the project manager
            projects = await Project.find({ projectManager: userId })
                .select("name description status");
        } 
        else if (user.role === "developer") {
            // Get projects where they are a member
            projects = await Project.find({ members: userId })
                .select("name description status");
        }

        return res.status(200).json({
            user,
            projects,
        });
    } 
    catch (error) {
        console.log("Error in getUserDetails controller:", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

// Delete Authenticated User
export const deleteAuthAccount = async (req, res) => {
  try {
    const userId = req.user._id; // get logged-in user ID from protectRoute middleware

    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Delete the user
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Clear JWT cookie
    res.cookie("jwt", "", { maxAge: 0 });

    return res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    console.log("Error in deleteAuthAccount:", error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};



