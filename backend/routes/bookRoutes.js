const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
  getBookStats
} = require('../controllers/bookController');
const { authenticateToken } = require('../middleware/auth');

// All routes are protected with JWT authentication
router.get('/stats', authenticateToken, getBookStats);
router.get('/', authenticateToken, getAllBooks);
router.get('/:id', authenticateToken, getBookById);
router.post('/', authenticateToken, addBook);
router.put('/:id', authenticateToken, updateBook);
router.delete('/:id', authenticateToken, deleteBook);

module.exports = router;
