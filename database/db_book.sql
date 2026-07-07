-- Database: db_book
-- Book Management System Database Schema

CREATE DATABASE IF NOT EXISTS db_book;
USE db_book;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Books Table
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(150) NOT NULL,
    penulis VARCHAR(100) NOT NULL,
    penerbit VARCHAR(100) NOT NULL,
    tahun INT NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default user (first user with own name)
-- Password: 'password123' (hashed with bcrypt, 10 rounds)
-- Hash generated using bcryptjs
INSERT INTO users (nama, email, password) VALUES
('Misael Tarigan', 'misael@gmail.com', '$2b$10$M6jNYNA1yQykLSczy.yDSe/FHURwWkNEx6qU6hbUL4W0vp7FP7ClO');

-- Sample books data
INSERT INTO books (judul, penulis, penerbit, tahun, kategori, user_id) VALUES
('Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 'Novel', 1),
('Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 'Novel', 1),
('Atomic Habits', 'James Clear', 'Avery Publishing', 2018, 'Self-Help', 1);
