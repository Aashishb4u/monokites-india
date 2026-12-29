// Single source of truth for supplier/contact data.
export const site = {
  name: "Monokite India",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  supplier: {
    name: "Jai Shriram Traders",
    email: "monokitesindia@gmail.com",
    phone: "7507665959",
  },
  // Default payment QR. An image uploaded in /admin (Payment settings) replaces it.
  upiQr: "/brand/upi-qr-v2.jpg",
  instagram: "https://www.instagram.com/monokiteindiaofficial/",
  // Instagram DM link used for bookings.
  instagramDm: "https://ig.me/m/monokiteindiaofficial",
  // Override with NEXT_PUBLIC_TELEGRAM_URL. Hidden when empty.
  telegram: process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "https://t.me/+919607665959",
} as const;

