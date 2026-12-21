const express = require('express');
const protect = require('../middleware/authMiddleware');
const {
  getSessions,
  getSession,
  createSession,
  updateSession,
  updateStatus,
  deleteSession,
} = require('../controllers/sessionController');

const router = express.Router();

// every study-session route requires a valid JWT
router.use(protect);

router.route('/').get(getSessions).post(createSession);
router.patch('/:id/status', updateStatus);
router.route('/:id').get(getSession).put(updateSession).delete(deleteSession);

module.exports = router;