const { pool } = require('../config/db');
const { logger } = require('../middleware/logger');

// Get all books
const getAllBooks = async (req, res) => {
  try {
    const [books] = await pool.execute(
      `SELECT b.*, u.nama as created_by_name
       FROM books b
       LEFT JOIN users u ON b.user_id = u.id
       ORDER BY b.created_at DESC`
    );

    logger.info(`Retrieved ${books.length} books`);

    res.json({
      success: true,
      count: books.length,
      data: books
    });
  } catch (error) {
    logger.error(`Get all books error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching books.',
      error: error.message
    });
  }
};

// Get single book by ID
const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const [books] = await pool.execute(
      `SELECT b.*, u.nama as created_by_name
       FROM books b
       LEFT JOIN users u ON b.user_id = u.id
       WHERE b.id = ?`,
      [id]
    );

    if (books.length === 0) {
      logger.warn(`Book not found: ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Book not found.'
      });
    }

    logger.info(`Retrieved book: ID ${id}`);

    res.json({
      success: true,
      data: books[0]
    });
  } catch (error) {
    logger.error(`Get book error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching book.',
      error: error.message
    });
  }
};

// Add new book
const addBook = async (req, res) => {
  try {
    const { judul, penulis, penerbit, tahun, kategori } = req.body;
    const user_id = req.user.id;

    // Validation
    if (!judul || !penulis || !penerbit || !tahun || !kategori) {
      logger.warn('Add book attempt failed: Missing required fields');
      return res.status(400).json({
        success: false,
        message: 'All fields (judul, penulis, penerbit, tahun, kategori) are required.'
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO books (judul, penulis, penerbit, tahun, kategori, user_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [judul, penulis, penerbit, tahun, kategori, user_id]
    );

    logger.info(`Book added: ${judul} by user ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Book added successfully.',
      data: {
        id: result.insertId,
        judul,
        penulis,
        penerbit,
        tahun,
        kategori,
        user_id
      }
    });
  } catch (error) {
    logger.error(`Add book error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while adding book.',
      error: error.message
    });
  }
};

// Update book
const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, penulis, penerbit, tahun, kategori } = req.body;

    // Check if book exists
    const [existingBooks] = await pool.execute(
      'SELECT * FROM books WHERE id = ?',
      [id]
    );

    if (existingBooks.length === 0) {
      logger.warn(`Update book failed: Book not found - ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Book not found.'
      });
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (judul) { updates.push('judul = ?'); values.push(judul); }
    if (penulis) { updates.push('penulis = ?'); values.push(penulis); }
    if (penerbit) { updates.push('penerbit = ?'); values.push(penerbit); }
    if (tahun) { updates.push('tahun = ?'); values.push(tahun); }
    if (kategori) { updates.push('kategori = ?'); values.push(kategori); }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update.'
      });
    }

    values.push(id);

    await pool.execute(
      `UPDATE books SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    logger.info(`Book updated: ID ${id} by user ${req.user.email}`);

    res.json({
      success: true,
      message: 'Book updated successfully.',
      data: { id, ...req.body }
    });
  } catch (error) {
    logger.error(`Update book error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while updating book.',
      error: error.message
    });
  }
};

// Delete book
const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if book exists
    const [existingBooks] = await pool.execute(
      'SELECT * FROM books WHERE id = ?',
      [id]
    );

    if (existingBooks.length === 0) {
      logger.warn(`Delete book failed: Book not found - ID ${id}`);
      return res.status(404).json({
        success: false,
        message: 'Book not found.'
      });
    }

    await pool.execute('DELETE FROM books WHERE id = ?', [id]);

    logger.info(`Book deleted: ID ${id} by user ${req.user.email}`);

    res.json({
      success: true,
      message: 'Book deleted successfully.'
    });
  } catch (error) {
    logger.error(`Delete book error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting book.',
      error: error.message
    });
  }
};

// Get book statistics
const getBookStats = async (req, res) => {
  try {
    // Total books
    const [bookCount] = await pool.execute('SELECT COUNT(*) as total FROM books');

    // Total users
    const [userCount] = await pool.execute('SELECT COUNT(*) as total FROM users');

    // Books by category
    const [categoryStats] = await pool.execute(
      `SELECT kategori, COUNT(*) as count
       FROM books
       GROUP BY kategori
       ORDER BY count DESC`
    );

    // Recent books
    const [recentBooks] = await pool.execute(
      `SELECT * FROM books ORDER BY created_at DESC LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        totalBooks: bookCount[0].total,
        totalUsers: userCount[0].total,
        booksByCategory: categoryStats,
        recentBooks
      }
    });
  } catch (error) {
    logger.error(`Get stats error: ${error.message}`);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics.',
      error: error.message
    });
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
  getBookStats
};
