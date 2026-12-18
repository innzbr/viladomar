/**
 * Team alerts for new leads and chat conversations. Configure any of:
 *  - TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID  (instant push on the phone)
 *  - SLACK_WEBHOOK_URL
 *  - RESEND_API_KEY + ALERT_EMAIL_TO (+ ALERT_EMAIL_FROM)
 * Failures are logged and never break the visitor's request.
 */
export async function notifyTeam(subject: string, body: string) {
  const jobs: Promise<unknown>[] = [];
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SLACK_WEBHOOK_URL, RESEND_API_KEY, ALERT_EMAIL_TO, ALERT_EMAIL_FROM } = process.env;
  const text = `${subject}\n\n${body}`.slice(0, 3900);
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
      }),
    );
  }
  if (SLACK_WEBHOOK_URL) {
    jobs.push(fetch(SLACK_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) }));
  }
  if (RESEND_API_KEY && ALERT_EMAIL_TO) {
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${RESEND_API_KEY}` },
        body: JSON.stringify({ from: ALERT_EMAIL_FROM ?? "Vila do Mar <alertas@resend.dev>", to: ALERT_EMAIL_TO.split(","), subject, text: body }),
      }),
    );
  }
  if (!jobs.length) console.warn("[notify] no alert channel configured:", subject);
  const res = await Promise.allSettled(jobs);
  res.forEach((r) => r.status === "rejected" && console.error("[notify]", r.reason));
}

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/;
const PHONE = /(\+?\d[\d\s().-]{7,}\d)/;
export const hasContact = (s: string) => EMAIL.test(s) || PHONE.test(s);
