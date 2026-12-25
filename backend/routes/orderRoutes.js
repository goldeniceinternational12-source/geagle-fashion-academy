const express = require("express");
const controller = require("../controllers/orderController");
const { authenticate, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", controller.createOrder);

router.get("/", authenticate, adminOnly, controller.getOrders);
router.patch("/:id", authenticate, adminOnly, controller.updateOrder);

module.exports = router;
