type NotifyItem = {
  productName: string;
  ordered: number;
  booked: number;
};

type NotifyInput = {
  batchId: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  results: NotifyItem[];
};

function adminOrdersUrl(): string {
  const base = (process.env.APP_URL || "").replace(/\/+$/, "");
  return base ? `${base}/admin/orders` : "/admin/orders";
}

function buildMessage(input: NotifyInput): string {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "DRA VERA";
  const lines: string[] = [];
  lines.push(`New request on ${storeName}`);
  lines.push("");
  lines.push(`Customer: ${input.customerName}`);
  lines.push(`Phone: ${input.customerPhone}`);
  lines.push("");
  lines.push("Items:");

  for (const item of input.results) {
    if (item.ordered > 0) {
      lines.push(`- ${item.ordered} x ${item.productName} (order)`);
    }
    if (item.booked > 0) {
      lines.push(`- ${item.booked} x ${item.productName} (booking)`);
    }
  }

  if (input.notes) {
    lines.push("");
    lines.push(`Notes: ${input.notes}`);
  }

  lines.push("");
  lines.push(`Open: ${adminOrdersUrl()}`);
  return lines.join("\n");
}

async function sendTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Telegram notify failed (${response.status}): ${body.slice(0, 200)}`);
  }
}

async function sendWebhook(payload: NotifyInput & { message: string }): Promise<void> {
  const url = process.env.ADMIN_NOTIFY_WEBHOOK_URL;
  if (!url) return;

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Webhook notify failed (${response.status}): ${body.slice(0, 200)}`);
  }
}

async function sendEmail(subject: string, text: string): Promise<void> {
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM ||
    `${process.env.NEXT_PUBLIC_STORE_NAME || "DRA VERA"} <onboarding@resend.dev>`;

  if (!to) return;
  if (!apiKey) {
    console.warn("[notify] ADMIN_NOTIFY_EMAIL is set but RESEND_API_KEY is missing; skipping email");
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Email notify failed (${response.status}): ${body.slice(0, 200)}`);
  }
}

export async function notifyAdminNewRequest(input: NotifyInput): Promise<void> {
  const message = buildMessage(input);
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "DRA VERA";
  const subject = `New order request - ${storeName}`;

  console.info("[notify] new order request", {
    batchId: input.batchId,
    customer: input.customerName,
    phone: input.customerPhone,
    items: input.results.length,
  });

  const jobs: Promise<void>[] = [];

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    jobs.push(sendTelegram(message));
  }
  if (process.env.ADMIN_NOTIFY_WEBHOOK_URL) {
    jobs.push(sendWebhook({ ...input, message }));
  }
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    jobs.push(sendEmail(subject, message));
  }

  if (jobs.length === 0) return;

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[notify] admin notification failed", result.reason);
    }
  }
}
