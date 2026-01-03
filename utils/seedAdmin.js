import Admin from "../models/Admin.js";

const seedAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await Admin.findOne({ email: "admin@gmail.com" });

    if (!adminExists) {
      // Create admin
      await Admin.create({
        email: "admin@gmail.com",
        password: "admin@123",
      });
      console.log("✅ Default admin created: admin@gmail.com");
    } else {
      console.log("✅ Admin already exists");
    }
  } catch (error) {
    console.error("❌ Error creating admin:", error.message);
  }
};

export default seedAdmin;