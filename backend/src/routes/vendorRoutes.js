const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');

router.get('/', vendorController.getAllVendors);
router.get('/:id', vendorController.getVendorById);
router.post('/', vendorController.createVendor);
router.put('/:id', vendorController.updateVendor);
router.delete('/:id', vendorController.deleteVendor);
router.post('/:id/products', vendorController.addProductToVendor);
router.delete('/:id/products/:productId', vendorController.removeProductFromVendor);
router.get('/:id/products', vendorController.getVendorProducts);

module.exports = router;
