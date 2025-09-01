import crypto from "crypto";

export const action = async ({ request }) => {
  const secret = "9a1291ec384ccc54149156de8d2bed56"; // ensure correct key
  const rawBody = await request.text();
  console.log("rawBody ", rawBody);
  // Normalize headers
  const headers = Object.fromEntries(request.headers);
  const hmacHeader = headers["x-shopify-hmac-sha256"];

  // Generate local hash
  const generatedHash = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("base64");

  if (generatedHash !== hmacHeader) {
    console.error("❌ HMAC mismatch");
    return new Response("Unauthorized", { status: 401 });
  }

  console.log("✅ HMAC verified");
  const payload = JSON.parse(rawBody);
  console.log("payload ", payload);

  // process webhook
  return new Response("OK", { status: 200 });
};

// import { authenticate } from "../shopify.server";
// import crypto from "crypto";

// export const action = async ({ request }) => {
//   try {
//     console.log("📦 Incoming webhook...");

//     // 🟢 Debug: Print headers
//     const headers = Object.fromEntries(request.headers);
//     console.log("📦 Headers:", headers);
//     const rawBody = await request.text();
//     // console.log("📦 rawBody:", rawBody);
//     // ✅ Try with Shopify SDK verification
//     try {
//       const { topic, shop, payload } = await authenticate.webhook(request);

//       console.log("✅ Webhook verified by Shopify SDK");
//       console.log("📦 topic", topic);
//       console.log("📦 shop:", shop);
//       console.log("📦 payload (order)", payload);

//       if (topic !== "ORDERS_CREATE") {
//         return new Response("Ignored", { status: 204 });
//       }

//       return new Response(
//         JSON.stringify({ shop, topic, order: payload }, null, 2),
//         { status: 200, headers: { "Content-Type": "application/json" } },
//       );
//     } catch (err) {
//       console.error("❌ Shopify SDK verification failed:", err.message);

//       // 🟠 Fallback: Manual HMAC verification (debug purpose)

//       const hmacHeader = headers["x-shopify-hmac-sha256"];

//       const generatedHash = crypto
//         .createHmac("sha256", "9a1291ec384ccc54149156de8d2bed56")
//         .update(rawBody, "utf8")
//         .digest("base64");

//       console.log("🔑 Shopify Header HMAC:", hmacHeader);
//       console.log("🔑 Generated Local HMAC:", generatedHash);

//       if (generatedHash === hmacHeader) {
//         console.log("✅ Manual HMAC verification passed");
//         return new Response("HMAC Verified (manual)", { status: 200 });
//       } else {
//         console.error("❌ Manual HMAC verification failed");
//         return new Response("Unauthorized", { status: 401 });
//       }
//     }
//   } catch (err) {
//     console.error("❌ Webhook route error:", err);
//     return new Response(JSON.stringify({ error: err.message }), {
//       status: 500,
//       headers: { "Content-Type": "application/json" },
//     });
//   }
// };

// ❌ GET request block karna (webhooks always POST)
export const loader = () => new Response("Method Not Allowed", { status: 405 });

// import { authenticate } from "../shopify.server";

// export const action = async ({ request }) => {
//   try {
//     // HMAC verify + context (topic, shop, payload, etc.)
//     const { topic, shop, payload } = await authenticate.webhook(request);

//     // Shopify topic uppercase hota hai
//     if (topic !== "ORDERS_CREATE") {
//       return new Response("Ignored", { status: 204 });
//     }

//     // Order payload received
//     console.log("✅ Order webhook:", shop, payload?.id, payload?.name);

//     // (Optional) Dispatch portal ko forward karo
//     // if (process.env.PORTAL_URL) {
//     //   await fetch(process.env.PORTAL_URL, {
//     //     method: "POST",
//     //     headers: {
//     //       "Content-Type": "application/json",
//     //       ...(process.env.PORTAL_TOKEN
//     //         ? { Authorization: `Bearer ${process.env.PORTAL_TOKEN}` }
//     //         : {}),
//     //     },
//     //     body: JSON.stringify(payload),
//     //   });
//     // }

//     return new Response(null, { status: 200 });
//   } catch (err) {
//     console.error("❌ Webhook error:", err);
//     // HMAC fail ya parse error par 401/400
//     return new Response("Unauthorized", { status: 401 });
//   }
// };

// // GET hits ko block karne ke liye (optional guard)
// export const loader = () => new Response("Method Not Allowed", { status: 405 });
