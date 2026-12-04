import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    password: {
      type: String,
      minlength: 6,
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      default: null,
    },

    profileImage: {
      type: String,
      default: null,
    },

    expoPushToken: {
      type: String,
      default: null,
      trim: true,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    language: {
      type: String,
      enum: ["gujarati", "hindi", "english", "marathi"],
      default: "english",
    },

    notifications: {
      weatherAlerts: { type: Boolean, default: true },
      diseaseAlerts: { type: Boolean, default: true },
      mandiAlerts: { type: Boolean, default: true },
    },

    location: {
      village: {
        type: String,
        trim: true,
        maxlength: 100,
      },
      district: {
        type: String,
        trim: true,
        maxlength: 100,
      },
      state: {
        type: String,
        trim: true,
        maxlength: 100,
      },
    },

    role: {
      type: String,
      enum: ["farmer", "agronomist", "admin", "expert", "moderator"],
      default: "farmer",
    },

    agronomistStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },

    agronomistProfile: {
      qualification: { type: String, trim: true, maxlength: 150, default: "" },
      specialization: { type: String, trim: true, maxlength: 150, default: "" },
      experienceYears: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  },
);

// Hash password only when password exists
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
