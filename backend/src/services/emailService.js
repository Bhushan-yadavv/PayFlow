function buildEmailContent(opts) {
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(opts.remainingBalance);

  const due = new Date(opts.dueDate).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const invoiceLabel = `invoice ${opts.invoiceNumber}`;

  switch (opts.templateType) {
    case "friendly":
      return {
        subject: `Payment reminder for invoice ${opts.invoiceNumber}`,
        preview: [
          `Hi ${opts.customerName},`,
          "",
          `This is a quick reminder that ${invoiceLabel} has an outstanding balance of ${amount}. The due date is ${due}.`,
          "",
          "Please arrange payment when convenient. If payment has already been made, you can ignore this reminder.",
          "",
          "Thank you,",
          "PayFlow",
        ].join("\n"),
      };

    case "overdue":
      return {
        subject: `Overdue invoice ${opts.invoiceNumber}: payment requested`,
        preview: [
          `Hi ${opts.customerName},`,
          "",
          `Our records show that ${invoiceLabel} is overdue. The remaining balance is ${amount}, and the due date was ${due}.`,
          "",
          "Please make the payment at the earliest, or reply to this email if you need help resolving the balance.",
          "",
          "Thank you,",
          "PayFlow",
        ].join("\n"),
      };

    case "final":
      return {
        subject: `Final notice for invoice ${opts.invoiceNumber}`,
        preview: [
          `Hi ${opts.customerName},`,
          "",
          `This is a final notice for ${invoiceLabel}. The outstanding balance is ${amount}, and the invoice was due on ${due}.`,
          "",
          "Please complete payment immediately or contact us today to avoid further escalation.",
          "",
          "Thank you,",
          "PayFlow",
        ].join("\n"),
      };

    default:
      throw new Error(`Unknown template type: ${opts.templateType}`);
  }
}

async function sendReminderEmail(opts) {
  const { subject, preview } = buildEmailContent(opts);

  const brevoApiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL;

  if (!brevoApiKey || !senderEmail) {
    console.warn(
      `BREVO_API_KEY or SENDER_EMAIL not set — reminder logged but not sent for invoice ${opts.invoiceNumber}`
    );

    return {
      success: true,
      messagePreview: preview,
    };
  }

  try {
    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": brevoApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "PayFlow",
            email: senderEmail,
          },

          to: [
            {
              email: opts.to,
            },
          ],

          subject,

          textContent: preview,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();

      console.error(
        `Brevo API error for invoice ${opts.invoiceNumber}:`,
        err
      );

      return {
        success: false,
        messagePreview: preview,
      };
    }

    console.log(
      `Reminder email sent to ${opts.to} for invoice ${opts.invoiceNumber}`
    );

    return {
      success: true,
      messagePreview: preview,
    };
  } catch (err) {
    console.error(
      `Failed to send reminder email for invoice ${opts.invoiceNumber}:`,
      err
    );

    return {
      success: false,
      messagePreview: preview,
    };
  }
}

module.exports = { sendReminderEmail };