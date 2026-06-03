-- ============================================
-- schema.sql — MySQL Database Schema
-- Hotel Booking System (Part 1)
-- Creates tables: users, rooms, bookings
-- Includes 5 sample room inserts
-- ============================================

CREATE DATABASE IF NOT EXISTS hotel_booking;
USE hotel_booking;

-- Users table: stores registered guests
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15)
);

-- Rooms table: stores available hotel rooms
CREATE TABLE rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    availability BOOLEAN DEFAULT TRUE
);

-- Bookings table: stores reservation records
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INT NOT NULL DEFAULT 1,
    status ENUM('confirmed', 'cancelled', 'pending') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- ============================================
-- Sample Room Data (5 rooms)
-- ============================================

INSERT INTO rooms (name, type, price, description, availability) VALUES
('Ocean View Suite', 'Suite', 8500.00, 'Luxurious suite with a panoramic ocean view, king-size bed, and private balcony.', TRUE),
('Deluxe Double Room', 'Deluxe', 5200.00, 'Spacious double room with modern amenities, city view, and complimentary breakfast.', TRUE),
('Standard Single Room', 'Standard', 2500.00, 'Comfortable single room ideal for solo travellers, includes Wi-Fi and TV.', TRUE),
('Family Room', 'Family', 6800.00, 'Large family room with two queen beds, mini-fridge, and a play area for kids.', TRUE),
('Presidential Suite', 'Suite', 15000.00, 'Top-floor presidential suite with jacuzzi, living area, and butler service.', FALSE);
