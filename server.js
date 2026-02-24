const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcryptjs = require("bcryptjs");
require("dotenv").config();

const app = express();
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Connection Error:", err));

// schema
const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please provide a name"],
  },
  email: {
    type: String,
    required: [true, "Please provide an email"],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please provide a valid email",
    ],
  },
  age: {
    type: Number,
    required: [true, "Please provide an age"],
  },
  course: {
    type: String,
    required: [true, "Please provide a course"],
  },
  password: {
    type: String,
    required: [true, "Please provide a password"],
    minlength: 6,
    select: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Student = mongoose.model("Student", studentSchema);

// middleware
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token missing",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.student = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      error: error.message,
    });
  }
};

// Register Endpoint
app.post("/register", async (req, res) => {
  try {
    const { name, email, age, course, password } = req.body;

    // Validate required fields
    if (!name || !email || !age || !course || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all required fields: name, email, age, course, password",
      });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create new student
    const student = new Student({
      name,
      email,
      age,
      course,
      password: hashedPassword,
    });

    await student.save();

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        age: student.age,
        course: student.course,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during registration",
      error: error.message,
    });
  }
});

// Login Endpoint
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find student
    const student = await Student.findOne({ email }).select("+password");
    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare passwords
    const isPasswordValid = await bcryptjs.compare(password, student.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: student._id, email: student.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        age: student.age,
        course: student.course,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
});

// Get all students with age > 21 (Protected)
app.get("/students", authMiddleware, async (req, res) => {
  try {
    const students = await Student.find({ age: { $gt: 21 } }).select(
      "-password",
    );

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while fetching students",
      error: error.message,
    });
  }
});

// Update student (Protected)
app.put("/students/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age, course } = req.body;

    // Validate if student exists
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Update fields if provided
    if (name) student.name = name;
    if (email) student.email = email;
    if (age) student.age = age;
    if (course) student.course = course;

    await student.save();

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
        age: student.age,
        course: student.course,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while updating student",
      error: error.message,
    });
  }
});

// Delete student (Protected)
app.delete("/students/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate if student ID is valid
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      student: {
        id: student._id,
        name: student.name,
        email: student.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while deleting student",
      error: error.message,
    });
  }
});

// dummy data
const seedDatabase = async () => {
  try {
    const count = await Student.countDocuments();
    if (count > 0) return;

    const studentsData = [
      {
        name: "John Doe",
        email: "john@example.com",
        age: 25,
        course: "Computer Science",
        password: await bcryptjs.hash("password123", 10),
      },
      {
        name: "Jane Smith",
        email: "jane@example.com",
        age: 22,
        course: "Information Technology",
        password: await bcryptjs.hash("password123", 10),
      },
      {
        name: "Mike Johnson",
        email: "mike@example.com",
        age: 23,
        course: "Engineering",
        password: await bcryptjs.hash("password123", 10),
      },
      {
        name: "Sarah Williams",
        email: "sarah@example.com",
        age: 21,
        course: "Business Administration",
        password: await bcryptjs.hash("password123", 10),
      },
      {
        name: "Robert Brown",
        email: "robert@example.com",
        age: 26,
        course: "Data Science",
        password: await bcryptjs.hash("password123", 10),
      },
    ];

    await Student.insertMany(studentsData);
    console.log("Database seeded with 5 students");
  } catch (error) {
    console.log("Error seeding database:", error);
  }
};

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  await seedDatabase();
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
