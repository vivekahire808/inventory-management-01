const express = require('express');
const router = express.Router();
const reorderController = require('../controllers/reorderController');

router.get('/', reorderController.getAllReorders);
router.get('/:id', reorderController.getReorderById);

module.exports = router;