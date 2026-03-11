const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// ================== SCHEMA ==================
const employeeSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true },
    department: { 
        type: String, 
        required: true,
        enum: ["HR", "IT", "Finance", "Marketing", "Operations"]
    },
    designation: { type: String, required: true },
    salary: { 
        type: Number, 
        required: true,
        min: [0, "Salary must be positive"]
    },
    dateOfJoining: { type: Date, required: true },
    employmentType: { 
        type: String, 
        required: true,
        enum: ["Full-time", "Part-time", "Contract"]
    },
    status: { 
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, { timestamps: true });

// ================== MODEL ==================
const Employee = mongoose.model('Employee', employeeSchema);

// ================== MIDDLEWARE ==================
app.use(express.json());

// ================== DATABASE CONNECTION ==================
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('✅ MongoDB Connected'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// ================== ROUTES ==================

// ➤ CREATE Employee
app.post('/employees', async (req, res) => {
    try {
        const employee = new Employee(req.body);
        await employee.save();
        res.status(201).json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ➤ GET All Employees
app.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ➤ GET Employee By ID
app.get('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }
        res.json(employee);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ➤ UPDATE Employee
app.put('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json(employee);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ➤ DELETE Employee
app.delete('/employees/:id', async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({ message: "Employee not found" });
        }

        res.json({ message: "Employee deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ➤ SEARCH Employee
app.get('/employees/search', async (req, res) => {
    try {
        const { name, department } = req.query;

        const query = {};

        if (name) {
            query.fullName = { $regex: name, $options: "i" };
        }

        if (department) {
            query.department = department;
        }

        const employees = await Employee.find(query);

        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ================== SERVER ==================
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});