// Server-side in-memory store for DEMO MODE (used when Supabase is not
// configured). Data lives for as long as the dev server runs and resets on
// restart — perfect for a clickable demo, never for production.

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

let nextOrderId = 100001;
let nextComplaintId = 200001;

const orders = [
  {
    id: nextOrderId++,
    created_at: hoursAgo(0.8),
    customer_name: "Sri Venkateswara Traders",
    contact_number: "9876543210",
    email: "venkataraotraders@example.com",
    delivery_location: "Guntur, Tenali (Near bus stand road)",
    order_summary: { "200ml": 12, "500ml": 8, "1L": 20 },
    total_quantity: 40,
    status: "Quote Requested",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(2.5),
    customer_name: "Anjaneyulu Distributors",
    contact_number: "9701122334",
    email: null,
    delivery_location: "East Godavari, Rajahmundry",
    order_summary: { "1L": 28, "500ml": 9 },
    total_quantity: 37,
    status: "Quote Requested",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(4.2),
    customer_name: "Lakshmi Water Point",
    contact_number: "9963445566",
    email: "lakshmiwater@example.com",
    delivery_location: "NTR, Vijayawada (Bhavanipuram)",
    order_summary: { "1L": 35 },
    total_quantity: 35,
    status: "Contacted",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(6.5),
    customer_name: "Balaji Packaged Stores",
    contact_number: "9440011223",
    email: null,
    delivery_location: "Krishna, Gudivada",
    order_summary: { "500ml": 15, "1L_SCR": 10 },
    total_quantity: 25,
    status: "Confirmed",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(9.0),
    customer_name: "Prasad Mini Stores",
    contact_number: "9490123456",
    email: "prasadmini@example.com",
    delivery_location: "Srikakulam, Tekkali",
    order_summary: { "500ml": 22, "1L": 15 },
    total_quantity: 37,
    status: "Quote Requested",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(27.0),
    customer_name: "Rajesh Beverage Hub",
    contact_number: "9391122334",
    email: null,
    delivery_location: "Visakhapatnam, Gajuwaka (Industrial area)",
    order_summary: { "200ml": 25, "500ml": 18, "1L": 12, "1L_SCR": 6 },
    total_quantity: 61,
    status: "Delivered",
  },
  {
    id: nextOrderId++,
    created_at: hoursAgo(31.0),
    customer_name: "Kavya Enterprises",
    contact_number: "9666778899",
    email: "kavyaent@example.com",
    delivery_location: "Tirupati, Srikalahasti",
    order_summary: { "200ml": 40 },
    total_quantity: 40,
    status: "Cancelled",
  },
];

const complaints = [
  {
    id: nextComplaintId++,
    created_at: hoursAgo(3.0),
    message:
      "Two of the 1 Liter cases delivered yesterday had damaged seals. Please replace them in the next delivery.",
    contact_name: "Srinivasa Traders",
    contact_number: "9701456789",
  },
  {
    id: nextComplaintId++,
    created_at: hoursAgo(8.5),
    message:
      "Delivery was almost three hours late and the driver did not answer the phone.",
    contact_name: null,
    contact_number: null,
  },
];

export function listOrders() {
  return [...orders].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}

export function createOrder(record) {
  const order = {
    id: nextOrderId++,
    created_at: new Date().toISOString(),
    ...record,
  };
  orders.push(order);
  return order;
}

export function updateOrderStatus(id, status) {
  const order = orders.find((o) => o.id === Number(id));
  if (!order) return false;
  order.status = status;
  return true;
}

export function listComplaints() {
  return [...complaints].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}

export function createComplaint(record) {
  const complaint = {
    id: nextComplaintId++,
    created_at: new Date().toISOString(),
    ...record,
  };
  complaints.push(complaint);
  return complaint;
}
