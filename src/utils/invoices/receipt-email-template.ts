type ReceiptEmailTemplateInput = {
  firstName: string;
  lastName: string;
  invoiceName: string;
  amount: number;
  currency: string;
  description: string;
  token: string;
  code: string;
};

export function buildReceiptEmailHtml(input: ReceiptEmailTemplateInput): string {
  const { firstName, lastName, invoiceName, amount, currency, description, token, code } = input;

  const receiptUrl = `https://bravenewmongoliatours.com/en/invoice/${token}/receipt`;
  const formattedAmount = new Intl.NumberFormat("en-US").format(amount);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Payment Confirmed — Brave New Mongolia Tours</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background:#1a1a1a;padding:32px 40px;">
              <p style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:0.5px;">
                Brave New Mongolia Tours
              </p>
              <p style="margin:6px 0 0;color:#aaaaaa;font-size:13px;">
                bravenewmongoliatours.com
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">

              <!-- Success badge -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="background:#dcfce7;border-radius:6px;padding:8px 16px;">
                    <span style="color:#16a34a;font-size:13px;font-weight:700;">&#10003; Payment Confirmed</span>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;color:#666666;font-size:13px;text-transform:uppercase;letter-spacing:1px;">
                Receipt #${code}
              </p>
              <h1 style="margin:0 0 6px;color:#1a1a1a;font-size:24px;font-weight:700;">
                ${invoiceName}
              </h1>
              <p style="margin:0 0 28px;color:#666666;font-size:14px;">
                ${firstName} ${lastName}
              </p>

              <!-- Amount -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9f9f9;border-radius:6px;margin-bottom:28px;">
                <tr>
                  <td style="padding:24px 28px;">
                    <p style="margin:0 0 4px;color:#888888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">
                      Amount paid
                    </p>
                    <p style="margin:0;color:#1a1a1a;font-size:36px;font-weight:700;">
                      ${formattedAmount} <span style="font-size:20px;font-weight:500;color:#555555;">${currency}</span>
                    </p>
                  </td>
                </tr>
              </table>

              ${description ? `
              <p style="margin:0 0 6px;color:#888888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Description</p>
              <p style="margin:0 0 28px;color:#333333;font-size:15px;line-height:1.6;">
                ${description}
              </p>
              ` : ""}

              <!-- Download receipt button -->
              <table cellpadding="0" cellspacing="0" style="margin-bottom:36px;">
                <tr>
                  <td style="background:#16a34a;border-radius:6px;">
                    <a href="${receiptUrl}"
                       style="display:inline-block;padding:16px 40px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:0.3px;">
                      Download Receipt (PDF) ↓
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;color:#888888;font-size:13px;line-height:1.6;">
                You can also download your receipt any time by visiting:<br/>
                <a href="${receiptUrl}" style="color:#1a1a1a;">${receiptUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9f9f9;padding:20px 40px;border-top:1px solid #eeeeee;">
              <p style="margin:0;color:#aaaaaa;font-size:12px;line-height:1.6;">
                Thank you for choosing Brave New Mongolia Tours. If you have any questions, reply to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
