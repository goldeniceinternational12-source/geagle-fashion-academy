import { useState } from "react";
import { toast } from "react-hot-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function CustomerOrderForm({ image }) {
  const [loading, setLoading] = useState(false);

  async function submitOrder(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const order = {
      customerName: data.get("customerName"),
      email: data.get("email"),
      phone: data.get("phone"),
      outfitType: data.get("outfitType"),
      description: data.get("description"),
      measurements: data.get("measurements"),
      quantity: Number(data.get("quantity"))
    };

    try {
      setLoading(true);

      const response = await fetch(API_URL + "/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(order)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order submission failed");
      }

      toast.success("Your order has been submitted successfully!");
      form.reset();
    } catch (error) {
      toast.error(error.message || "Unable to submit order");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content-container py-16">
      <p className="section-label">Bespoke Fashion</p>

      <h1 className="section-title mt-2">
        Custom Clothing Orders
      </h1>

      <div className="grid md:grid-cols-2 gap-8 mt-8">
        <img
          src={image}
          alt="Custom fashion design"
          className="w-full h-full max-h-[600px] object-cover rounded-2xl"
        />

        <form onSubmit={submitOrder} className="panel space-y-4">
          <h2 className="text-2xl font-bold text-burgundy">
            Request a Custom Outfit
          </h2>

          <input
            name="customerName"
            className="form-input"
            placeholder="Full name"
            required
          />

          <input
            name="email"
            type="email"
            className="form-input"
            placeholder="Email address"
            required
          />

          <input
            name="phone"
            type="tel"
            className="form-input"
            placeholder="Phone number"
            required
          />

          <select
            name="outfitType"
            className="form-input"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select outfit type
            </option>
            <option>Female Gown</option>
            <option>Traditional Wear</option>
            <option>Agbada</option>
            <option>Corporate Wear</option>
            <option>Bridal Wear</option>
            <option>Other</option>
          </select>

          <label className="block font-semibold">
            Quantity
          </label>

          <input
            name="quantity"
            type="number"
            min="1"
            defaultValue="1"
            className="form-input"
            required
          />

          <textarea
            name="description"
            className="form-input"
            rows="4"
            placeholder="Describe your desired design"
            required
          />

          <textarea
            name="measurements"
            className="form-input"
            rows="3"
            placeholder="Enter your measurements (optional)"
          />

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Order Request"}
          </button>
        </form>
      </div>
    </section>
  );
}
