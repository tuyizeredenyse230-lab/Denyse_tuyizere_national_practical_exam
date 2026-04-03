const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();
const port = process.env.PORT || 3000;

// Import models
const User = require('./models/User');
const Employee = require('./models/Employee');
const Department = require('./models/Department');
const Salary = require('./models/Salary');

// Middleware
app.use(cors());
app.use(express.json());

// prisma mysql connection

// ==================== AUTHENTICATION ENDPOINTS ====================

// Login endpoint
app.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Return user data (excluding password)
    const userWithoutPassword = user.toJSON();
    res.json({ message: 'Login successful', user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message || 'Authentication error' });
  }
});

// Register endpoint
app.post('/auth/register', async (req, res) => {
  const { username, password, full_name, email, role } = req.body;

  if (!username || !password || !full_name || !email) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Create new user
    const user = new User({
      username,
      password,
      full_name,
      email,
      role: role || 'user'
    });

    await user.save();

    res.status(201).json({ message: 'User registered successfully', userId: user._id });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: error.message || 'Registration error' });
  }
});

// Get all users endpoint
app.get('/auth/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// ==================== EMPLOYEE ENDPOINTS ====================

// Get all employees
app.get('/employees', async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('department_id', 'name')
      .sort({ created_at: -1 });
    
    // Transform to match expected format
    const transformedEmployees = employees.map(emp => ({
      _id: emp._id,
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      department_id: emp.department_id?._id,
      department_name: emp.department_id?.name,
      hire_date: emp.hire_date,
      created_at: emp.created_at
    }));
    
    res.json(transformedEmployees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Add new employee
app.post('/employees', async (req, res) => {
  const { name, email, phone, department_id, hire_date } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  try {
    // Check if email already exists
    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const employee = new Employee({
      name,
      email,
      phone,
      department_id: department_id || null,
      hire_date: hire_date || Date.now()
    });

    await employee.save();

    res.status(201).json({ message: 'Employee added successfully', employeeId: employee._id });
  } catch (error) {
    console.error('Error adding employee:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Update employee
app.put('/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, department_id, hire_date } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  try {
    // Check if email already exists for another employee
    const existingEmployee = await Employee.findOne({ email, _id: { $ne: id } });
    if (existingEmployee) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const employee = await Employee.findByIdAndUpdate(
      id,
      { name, email, phone, department_id, hire_date },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Delete employee
app.delete('/employees/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const employee = await Employee.findByIdAndDelete(id);

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Also delete associated salary records
    await Salary.deleteMany({ employee_id: id });

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// ==================== DEPARTMENT ENDPOINTS ====================

// Get all departments
app.get('/departments', async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (error) {
    console.error('Error fetching departments:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Add new department
app.post('/departments', async (req, res) => {
  const { name, location, manager } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Department name is required' });
  }

  try {
    const department = new Department({
      name,
      location,
      manager
    });

    await department.save();

    res.status(201).json({ message: 'Department added successfully', departmentId: department._id });
  } catch (error) {
    console.error('Error adding department:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Update department
app.put('/departments/:id', async (req, res) => {
  const { id } = req.params;
  const { name, location, manager } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Department name is required' });
  }

  try {
    const department = await Department.findByIdAndUpdate(
      id,
      { name, location, manager },
      { new: true, runValidators: true }
    );

    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    console.error('Error updating department:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Delete department
app.delete('/departments/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const department = await Department.findByIdAndDelete(id);

    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }

    // Update employees that reference this department
    await Employee.updateMany(
      { department_id: id },
      { $set: { department_id: null } }
    );

    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Error deleting department:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// ==================== SALARY ENDPOINTS ====================

// Get all salaries
app.get('/salaries', async (req, res) => {
  try {
    const salaries = await Salary.find()
      .populate('employee_id', 'name')
      .sort({ effective_date: -1 });
    
    // Transform to match expected format
    const transformedSalaries = salaries.map(sal => ({
      _id: sal._id,
      employee_id: sal.employee_id?._id,
      employee_name: sal.employee_id?.name,
      amount: sal.amount,
      bonus: sal.bonus,
      effective_date: sal.effective_date,
      created_at: sal.created_at
    }));
    
    res.json(transformedSalaries);
  } catch (error) {
    console.error('Error fetching salaries:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Add new salary
app.post('/salaries', async (req, res) => {
  const { employee_id, amount, bonus, effective_date } = req.body;

  if (!employee_id || !amount || !effective_date) {
    return res.status(400).json({ error: 'Employee, amount, and effective date are required' });
  }

  try {
    // Verify employee exists
    const employee = await Employee.findById(employee_id);
    if (!employee) {
      return res.status(400).json({ error: 'Employee not found' });
    }

    const salary = new Salary({
      employee_id,
      amount,
      bonus: bonus || 0,
      effective_date
    });

    await salary.save();

    res.status(201).json({ message: 'Salary added successfully', salaryId: salary._id });
  } catch (error) {
    console.error('Error adding salary:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Update salary
app.put('/salaries/:id', async (req, res) => {
  const { id } = req.params;
  const { employee_id, amount, bonus, effective_date } = req.body;

  if (!employee_id || !amount || !effective_date) {
    return res.status(400).json({ error: 'Employee, amount, and effective date are required' });
  }

  try {
    // Verify employee exists
    const employee = await Employee.findById(employee_id);
    if (!employee) {
      return res.status(400).json({ error: 'Employee not found' });
    }

    const salary = await Salary.findByIdAndUpdate(
      id,
      { employee_id, amount, bonus: bonus || 0, effective_date },
      { new: true, runValidators: true }
    );

    if (!salary) {
      return res.status(404).json({ error: 'Salary record not found' });
    }

    res.json({ message: 'Salary updated successfully' });
  } catch (error) {
    console.error('Error updating salary:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Delete salary
app.delete('/salaries/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const salary = await Salary.findByIdAndDelete(id);

    if (!salary) {
      return res.status(404).json({ error: 'Salary record not found' });
    }

    res.json({ message: 'Salary deleted successfully' });
  } catch (error) {
    console.error('Error deleting salary:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// ==================== REPORT ENDPOINTS ====================

// Full employee report with department and salary
app.get('/reports/employees-full', async (req, res) => {
  try {
    const employees = await Employee.find()
      .populate('department_id', 'name location')
      .sort({ name: 1 });

    const report = await Promise.all(employees.map(async (emp) => {
      const salary = await Salary.findOne({ employee_id: emp._id }).sort({ effective_date: -1 });
      
      return {
        id: emp._id,
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        hire_date: emp.hire_date,
        department_name: emp.department_id?.name,
        department_location: emp.department_id?.location,
        salary: salary?.amount,
        bonus: salary?.bonus,
        salary_effective_date: salary?.effective_date
      };
    }));

    res.json(report);
  } catch (error) {
    console.error('Error generating full report:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Department summary with statistics
app.get('/reports/department-summary', async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });

    const summary = await Promise.all(departments.map(async (dept) => {
      const employees = await Employee.find({ department_id: dept._id });
      const employeeIds = employees.map(emp => emp._id);
      
      const salaries = await Salary.find({ employee_id: { $in: employeeIds } });
      
      const totalSalary = salaries.reduce((sum, sal) => sum + sal.amount, 0);
      const totalBonuses = salaries.reduce((sum, sal) => sum + sal.bonus, 0);
      const avgSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;

      return {
        id: dept._id,
        department_name: dept.name,
        location: dept.location,
        manager: dept.manager,
        employee_count: employees.length,
        average_salary: avgSalary,
        total_payroll: totalSalary,
        total_bonuses: totalBonuses
      };
    }));

    res.json(summary);
  } catch (error) {
    console.error('Error generating department summary:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// Salary statistics
app.get('/reports/salary-stats', async (req, res) => {
  try {
    const salaries = await Salary.find();

    if (salaries.length === 0) {
      return res.json({
        total_records: 0,
        min_salary: 0,
        max_salary: 0,
        average_salary: 0,
        total_payroll: 0,
        total_bonuses: 0,
        average_bonus: 0
      });
    }

    const amounts = salaries.map(sal => sal.amount);
    const bonuses = salaries.map(sal => sal.bonus);

    const stats = {
      total_records: salaries.length,
      min_salary: Math.min(...amounts),
      max_salary: Math.max(...amounts),
      average_salary: amounts.reduce((a, b) => a + b, 0) / amounts.length,
      total_payroll: amounts.reduce((a, b) => a + b, 0),
      total_bonuses: bonuses.reduce((a, b) => a + b, 0),
      average_bonus: bonuses.reduce((a, b) => a + b, 0) / bonuses.length
    };

    res.json(stats);
  } catch (error) {
    console.error('Error generating salary stats:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

app.get('/', async (req, res) => {
  const dp = await prisma.department.findUnique({
    where: {
      department_code: parseInt(100),
    },
    select: {
      department_name: true,
    }
  })

  res.json(dp)
})
// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

module.exports = app;
