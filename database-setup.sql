-- Employee Management System Database Setup
-- Database: emps

-- Create database
CREATE DATABASE IF NOT EXISTS emps;
USE emps;

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS salary;
DROP TABLE IF EXISTS employee;
DROP TABLE IF EXISTS department;
DROP TABLE IF EXISTS users;

-- Create department table
CREATE TABLE department (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100),
  manager VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create employee table
CREATE TABLE employee (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20),
  department_id INT,
  hire_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES department(id) ON DELETE SET NULL
);

-- Create salary table
CREATE TABLE salary (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  bonus DECIMAL(10, 2) DEFAULT 0,
  effective_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employee(id) ON DELETE CASCADE
);

-- Create users table for authentication
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  role ENUM('admin', 'manager', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample departments
INSERT INTO department (name, location, manager) VALUES
('Human Resources', 'Building A, Floor 1', 'John Smith'),
('Engineering', 'Building B, Floor 2', 'Jane Doe'),
('Marketing', 'Building A, Floor 3', 'Mike Johnson'),
('Finance', 'Building C, Floor 1', 'Sarah Williams'),
('Sales', 'Building A, Floor 2', 'David Brown');

-- Insert sample employees
INSERT INTO employee (name, email, phone, department_id, hire_date) VALUES
('Alice Johnson', 'alice.johnson@company.com', '+1-555-0101', 2, '2022-01-15'),
('Bob Williams', 'bob.williams@company.com', '+1-555-0102', 2, '2021-06-20'),
('Carol Davis', 'carol.davis@company.com', '+1-555-0103', 1, '2023-03-10'),
('David Miller', 'david.miller@company.com', '+1-555-0104', 3, '2022-08-05'),
('Eva Garcia', 'eva.garcia@company.com', '+1-555-0105', 4, '2021-11-30'),
('Frank Rodriguez', 'frank.rodriguez@company.com', '+1-555-0106', 5, '2023-01-25'),
('Grace Lee', 'grace.lee@company.com', '+1-555-0107', 2, '2022-05-12'),
('Henry Martinez', 'henry.martinez@company.com', '+1-555-0108', 1, '2021-09-18'),
('Ivy Chen', 'ivy.chen@company.com', '+1-555-0109', 3, '2023-02-28'),
('Jack Wilson', 'jack.wilson@company.com', '+1-555-0110', 4, '2022-07-14');

-- Insert sample salaries
INSERT INTO salary (employee_id, amount, bonus, effective_date) VALUES
(1, 75000.00, 5000.00, '2023-01-01'),
(2, 85000.00, 7500.00, '2023-01-01'),
(3, 55000.00, 3000.00, '2023-01-01'),
(4, 65000.00, 4000.00, '2023-01-01'),
(5, 70000.00, 4500.00, '2023-01-01'),
(6, 60000.00, 3500.00, '2023-01-01'),
(7, 80000.00, 6000.00, '2023-01-01'),
(8, 52000.00, 2500.00, '2023-01-01'),
(9, 62000.00, 3800.00, '2023-01-01'),
(10, 68000.00, 4200.00, '2023-01-01');

-- Display confirmation
SELECT 'Database setup completed successfully!' AS status;
SELECT COUNT(*) AS department_count FROM department;
SELECT COUNT(*) AS employee_count FROM employee;
SELECT COUNT(*) AS salary_count FROM salary;
