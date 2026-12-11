
const http = require("http");
const login = require("@dongdev/fca-unofficial");

const PORT = process.env.PORT || 3000;
const OWNER_ID = process.env.OWNER_ID;
const APPSTATE_JSON = process.env.APPSTATE_JSON;

// صفحة بسيطة للتأكد أن الاستضافة شغالة
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Narcissus Bot is running");
}).listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

if (!APPSTATE_JSON || !OWNER_ID) {
  console.error("Missing APPSTATE_JSON or OWNER_ID");
  process.exit(1);
}

let appState;

try {
  appState = JSON.parse(APPSTATE_JSON);
} catch (error) {
  console.error("APPSTATE_JSON is not valid JSON");
  process.exit(1);
}

login(
  { appState },
  { listenEvents: true, autoReconnect: true },
  (err, api) => {
    if (err) {
      console.error("Login failed:", err);
      return;
    }

    console.log("Narcissus Bot connected!");

    api.listenMqtt((error, event) => {
      if (error) {
        console.error("Listening error:", error);
        return;
      }

      if (!event || event.type !== "message") return;
      if (event.senderID !== OWNER_ID) return;

      const message = (event.body || "").trim();

      if (message === "/ping") {
        api.sendMessage("نرجس بوت يعمل بنجاح 🌸", event.threadID);
      }

      if (message === "/help") {
        api.sendMessage(
          "أهلاً بك في نرجس بوت 🌸\nالأمر المتاح حالياً:\n/ping",
          event.threadID
        );
      }
    });
  }
);
