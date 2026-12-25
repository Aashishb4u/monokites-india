export type OrderStatus = "pending_payment" | "awaiting_verification" | "payment_received" | "payment_rejected" | "completed";

export type OrderItem = { slug: string; name: string; price: number; advance: number; qty: number;
  /** Colour chosen at order time (name and hex copied, like prices). Absent on older orders and colourless products. */
  color?: string; colorHex?: string };

export type Order = {
  id: string;
  createdAt: string;
  name: string; phone: string; email: string;
  house: string; landmark: string; street: string; city: string; district: string; state: string; pin: string;
  /** Prices are copied at order time, later product edits do not change old orders. */
  items: OrderItem[];
  total: number;
  /** Amount the customer pays now by UPI (the advance). The rest is paid on delivery. */
  amountDue: number;
  status: OrderStatus;
  txnId: string;
  /** Private file name, served only to the admin. */
  receipt: string;
  rejectReason: string;
  /** Receipt reading ("" = no receipt yet). Extracted values are hints for the admin and never mark an order paid. */
  ocrState: "" | "pending" | "done" | "failed";
  receiptAmount: number | null;
  receiptRef: string;
  receiptPaidAt: string;
  receiptStatus: string;
  /** When the admin deleted the order ("" = not deleted). Deleted orders are kept, never removed. */
  deletedAt: string;
};
