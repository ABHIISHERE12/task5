# Student Management System - JWT Based

A Node.js/Express backend system for managing students with JWT-based authentication.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Prerequisites

- Node.js installed
- MongoDB running locally on `mongodb://localhost:27017` or update the `MONGODB_URI` in `.env`

### 3. Configuration

Update the `.env` file with your settings:

```
MONGODB_URI=mongodb://localhost:27017/student_management
JWT_SECRET=your_jwt_secret_key_here_change_in_production
PORT=5000
```

### 4. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:5000`

---

## API Endpoints

### Authentication Endpoints (Public)

#### Register

- **Method:** POST
- **Endpoint:** `/register`
- **Headers:** `Content-Type: application/json`
- **Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "age": 25,
  "course": "Computer Science",
  "password": "password123"
}
```

- **Response:**

```json
{
  "success": true,
  "message": "Student registered successfully",
  "student": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "age": 25,
    "course": "Computer Science"
  }
}
```

#### Login

- **Method:** POST
- **Endpoint:** `/login`
- **Headers:** `Content-Type: application/json`
- **Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

- **Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "student": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "age": 25,
    "course": "Computer Science"
  }
}
```

---

### Protected Student Endpoints (Requires JWT Token)

#### Get All Students (Age > 21)

- **Method:** GET
- **Endpoint:** `/students`
- **Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Response:**

```json
{
  "success": true,
  "count": 5,
  "students": [
    {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "age": 25,
      "course": "Computer Science"
    }
  ]
}
```

#### Update Student

- **Method:** PUT
- **Endpoint:** `/students/:id`
- **Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Body:** (optional fields)

```json
{
  "name": "John Updated",
  "age": 26,
  "course": "Software Engineering"
}
```

- **Response:**

```json
{
  "success": true,
  "message": "Student updated successfully",
  "student": {
    "id": "...",
    "name": "John Updated",
    "email": "john@example.com",
    "age": 26,
    "course": "Software Engineering"
  }
}
```

#### Delete Student

- **Method:** DELETE
- **Endpoint:** `/students/:id`
- **Headers:**
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
- **Response:**

```json
{
  "success": true,
  "message": "Student deleted successfully",
  "student": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

## Error Handling

### Missing Fields

```json
{
  "success": false,
  "message": "Please provide all required fields: name, email, age, course, password"
}
```

### Invalid Login

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### Token Missing/Invalid

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### Student Not Found

```json
{
  "success": false,
  "message": "Student not found"
}
```

### Server Error

```json
{
  "success": false,
  "message": "Server error message",
  "error": "error details"
}
```

---

## Database Schema

### Student Collection

- **name** (String, required) - Student's full name
- **email** (String, required, unique) - Student's email
- **age** (Number, required) - Student's age
- **course** (String, required) - Course enrolled in
- **password** (String, required, hashed) - Student's password
- **createdAt** (Date) - Account creation timestamp

### Default Test Credentials

The database is automatically seeded with 5 student records when the server starts:

- Email: `john@example.com` | Password: `password123`
- Email: `jane@example.com` | Password: `password123`
- Email: `mike@example.com` | Password: `password123`
- Email: `sarah@example.com` | Password: `password123`
- Email: `robert@example.com` | Password: `password123`

---

## Features Implemented

✅ JWT-based Authentication
✅ Password Hashing with bcryptjs
✅ MongoDB Database Integration
✅ Auth Middleware for Protected Routes
✅ Student Filter (Age > 21)
✅ Comprehensive Error Handling
✅ Auto Database Seeding
✅ Input Validation
