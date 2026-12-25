import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const statuses = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED"
];

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [filter, setFilter] = useState("ALL");

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionStorage.getItem("geagle_admin_token")}`
    };
  }

  async function loadOrders() {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: headers()
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders.");
      }

      setOrders(data.orders || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function updateField(id, field, value) {
    setOrders(previous =>
      previous.map(order =>
        order.id === id
          ? { ...order, [field]: value }
          : order
      )
    );
  }

  async function saveOrder(order) {
    setSaving(order.id);

    try {
      const response = await fetch(
        `${API_URL}/orders/${order.id}`,
        {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({
            status: order.status,
            price: order.price ?? "",
            adminNotes: order.adminNotes || ""
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Update failed.");
      }

      setOrders(previous =>
        previous.map(item =>
          item.id === order.id ? data.order : item
        )
      );

      toast.success("Order updated successfully.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving("");
    }
  }

  const filtered = orders.filter(order =>
    filter === "ALL" || order.status === filter
  );

  return (
    <div>
      <p className="section-label">Administration</p>

      <h1 className="section-title mt-2">
        Custom Order Management
      </h1>

      <p className="text-gray-600 mt-2">
        Manage customer requests, pricing and order progress.
      </p>

      <div className="panel mt-6">
        <label className="block font-semibold mb-2">
          Filter by status
        </label>

        <select
          className="form-input"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="ALL">All Orders</option>

          {statuses.map(status => (
            <option key={status} value={status}>
              {status.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-6">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <div className="panel mt-6">
          No custom orders found.
        </div>
      ) : (
        <div className="space-y-5 mt-6">
          {filtered.map(order => (
            <div key={order.id} className="panel space-y-4">

              <h2 className="text-2xl font-bold text-burgundy">
                {order.customerName}
              </h2>

              <p>Email: {order.email}</p>
              <p>Phone: {order.phone}</p>
              <p>Outfit: {order.outfitType}</p>
              <p>Quantity: {order.quantity}</p>

              <p>
                Submitted:{" "}
                {new Date(order.createdAt).toLocaleString()}
              </p>

              <div>
                <strong>Design description</strong>
                <p className="whitespace-pre-wrap">
                  {order.description}
                </p>
              </div>

              {order.measurements && (
                <div>
                  <strong>Measurements</strong>
                  <p>{order.measurements}</p>
                </div>
              )}

              <label className="block font-semibold">
                Order Status
              </label>

              <select
                className="form-input"
                value={order.status}
                onChange={e =>
                  updateField(order.id, "status", e.target.value)
                }
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>

              <label className="block font-semibold">
                Order Price (NGN)
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                className="form-input"
                value={order.price ?? ""}
                onChange={e =>
                  updateField(order.id, "price", e.target.value)
                }
              />

              <label className="block font-semibold">
                Admin Notes
              </label>

              <textarea
                className="form-input"
                rows="3"
                value={order.adminNotes || ""}
                onChange={e =>
                  updateField(order.id, "adminNotes", e.target.value)
                }
              />

              <button
                type="button"
                className="btn-primary"
                disabled={saving === order.id}
                onClick={() => saveOrder(order)}
              >
                {saving === order.id ? "Saving..." : "Save Order"}
              </button>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
