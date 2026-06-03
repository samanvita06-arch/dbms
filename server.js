// ============================================
// server.js — Node.js + Express Backend
// Hotel Booking System (Part 1)
// Routes: rooms, bookings, register, login
// ============================================

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ============================================
// MySQL Connection Configuration
// Update these values to match your local setup
// ============================================
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',           // <-- put your MySQL password here
    database: 'hotel_booking'
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('MySQL connection failed:', err.message);
        process.exit(1);
    }
    console.log('Connected to MySQL database.');
});

// ============================================
// ROUTE: GET /api/rooms
// Fetches all rooms from the database
// Used by the frontend to display available rooms
// ============================================
app.get('/api/rooms', (req, res) => {
    const sql = 'SELECT * FROM rooms';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching rooms:', err.message);
            return res.status(500).json({ error: 'Failed to fetch rooms' });
        }
        res.json(results);
    });
});

// ============================================
// ROUTE: POST /api/bookings
// Creates a new booking record
// Expects: user_id, room_id, check_in, check_out, guests
// ============================================
app.post('/api/bookings', (req, res) => {
    const { user_id, room_id, check_in, check_out, guests } = req.body;

    // Basic validation
    if (!user_id || !room_id || !check_in || !check_out || !guests) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const sql = 'INSERT INTO bookings (user_id, room_id, check_in, check_out, guests) VALUES (?, ?, ?, ?, ?)';

    db.query(sql, [user_id, room_id, check_in, check_out, guests], (err, result) => {
        if (err) {
            console.error('Error creating booking:', err.message);
            return res.status(500).json({ error: 'Failed to create booking' });
        }
        res.status(201).json({
            message: 'Booking created successfully',
            bookingId: result.insertId
        });
    });
});

// ============================================
// ROUTE: GET /api/bookings/:userId
// Fetches all bookings for a specific user
// Joins with rooms table to include room details
// ============================================
app.get('/api/bookings/:userId', (req, res) => {
    const { userId } = req.params;

    const sql = `
        SELECT b.id, b.check_in, b.check_out, b.guests, b.status, b.created_at,
               r.name AS room_name, r.type AS room_type, r.price
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching bookings:', err.message);
            return res.status(500).json({ error: 'Failed to fetch bookings' });
        }
        res.json(results);
    });
});

// ============================================
// ROUTE: POST /api/register
// Registers a new user account
// Expects: name, email, password, phone
// NOTE: Passwords are stored as plain text here
//       (for college project purposes only)
// ============================================
app.post('/api/register', (req, res) => {
    const { name, email, password, phone } = req.body;

    // Basic validation
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const sql = 'INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)';

    db.query(sql, [name, email, password, phone || null], (err, result) => {
        if (err) {
            // Handle duplicate email
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Email already registered' });
            }
            console.error('Error registering user:', err.message);
            return res.status(500).json({ error: 'Failed to register user' });
        }
        res.status(201).json({
            message: 'User registered successfully',
            userId: result.insertId
        });
    });
});

// ============================================
// ROUTE: POST /api/login
// Authenticates a user with email and password
// Returns user info on success (no JWT for simplicity)
// ============================================
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const sql = 'SELECT id, name, email, phone FROM users WHERE email = ? AND password = ?';

    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error('Error during login:', err.message);
            return res.status(500).json({ error: 'Login failed' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        res.json({
            message: 'Login successful',
            user: results[0]
        });
    });
});

// ============================================
// Start the server
// ============================================
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Hotel Booking Server running on http://localhost:${PORT}`);
});
