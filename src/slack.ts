/** Send a notification to Slack */
export async function sendMessage(message: string): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error("SLACK_WEBHOOK_URL is not set");
  }

  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: message }),
  });

  if (!res.ok) {
    throw new Error(`Failed to send notification: ${res.status} ${await res.text()}`);
  }

  console.log("Notification sent");
}
