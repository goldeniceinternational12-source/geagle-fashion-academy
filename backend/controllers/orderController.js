const prisma = require("../config/database");

exports.createOrder = async (req, res) => {
  try {
    const {
      customerName, email, phone, outfitType,
      description, measurements, quantity
    } = req.body;

    const required = [customerName, email, phone, outfitType, description];

    if (required.some(v => typeof v !== "string" || !v.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields."
      });
    }

    const qty = Number(quantity ?? 1);

    if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid quantity."
      });
    }

    const order = await prisma.customOrder.create({
      data: {
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        outfitType: outfitType.trim(),
        description: description.trim(),
        measurements: typeof measurements === "string"
          ? measurements.trim() : null,
        quantity: qty
      }
    });

    return res.status(201).json({
      success: true,
      message: "Custom order submitted successfully.",
      order
    });
  } catch (error) {
    console.error("Create order:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit order."
    });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await prisma.customOrder.findMany({
      orderBy: { createdAt: "desc" }
    });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error("Get orders:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load orders."
    });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, price, adminNotes } = req.body;

    const allowed = [
      "PENDING", "CONFIRMED", "IN_PROGRESS",
      "COMPLETED", "CANCELLED"
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status."
      });
    }

    const data = { status };

    if (price !== undefined && price !== null && price !== "") {
      const amount = Number(price);
      if (!Number.isFinite(amount) || amount < 0 || amount > 9999999999.99) {
        return res.status(400).json({
          success: false,
          message: "Invalid order price."
        });
      }
      data.price = amount;
    }

    if (typeof adminNotes === "string") {
      data.adminNotes = adminNotes.trim();
    }

    const order = await prisma.customOrder.update({
      where: { id },
      data
    });

    return res.json({
      success: true,
      message: "Order updated successfully.",
      order
    });
  } catch (error) {
    console.error("Update order:", error);
    return res.status(error.code === "P2025" ? 404 : 500).json({
      success: false,
      message: "Unable to update order."
    });
  }
};
