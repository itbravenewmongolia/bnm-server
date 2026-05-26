import { SESClient, SendEmailCommand, type SendEmailCommandInput, type SendEmailCommandOutput } from "@aws-sdk/client-ses";
import type { SESClientConfig } from "@aws-sdk/client-ses";

const DEFAULT_SUBJECT = "Tour booking request";
const DEFAULT_FROM_EMAIL = "sales@bravenewmongoliatours.com";
const DEFAULT_TO_EMAILS = [DEFAULT_FROM_EMAIL];
const EMPTY_VALUE = "-";

type SendEmailInput = {
  data: unknown;
  from?: string;
  subject?: string;
  to?: string[];
};

export type SendEmailResult =
  | {
    ok: true;
    messageId?: string;
    response: SendEmailCommandOutput;
  }
  | {
    ok: false;
    error: Error;
  };

let sesClient: SESClient | null = null;

const getEnv = (...names: string[]) => {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) {
      return value;
    }
  }
  return undefined;
};

const getRegion = () =>
  getEnv("AWS_REGION", "AWS_DEFAULT_REGION", "SES_REGION", "REGION");

const getFromEmail = () => getEnv("SES_FROM_EMAIL", "AWS_SES_FROM_EMAIL") ?? DEFAULT_FROM_EMAIL;

const getCredentials = () => {
  const accessKeyId = getEnv("AWS_ACCESS_KEY_ID", "ACCESS_KEY_ID");
  const secretAccessKey = getEnv("AWS_SECRET_ACCESS_KEY", "SECRET_ACCESS_KEY");

  if (!accessKeyId || !secretAccessKey) {
    return undefined;
  }

  return {
    accessKeyId,
    secretAccessKey,
  };
};

const getSesClient = () => {
  if (sesClient) {
    return sesClient;
  }

  const region = getRegion();

  if (!region) {
    throw new Error(
      "AWS region is missing. Set AWS_REGION, AWS_DEFAULT_REGION, SES_REGION, or REGION."
    );
  }

  const sesConfig: SESClientConfig = { region };
  const credentials = getCredentials();

  if (credentials) {
    sesConfig.credentials = credentials;
  }

  sesClient = new SESClient(sesConfig);

  return sesClient;
};

const stringifyData = (data: unknown): string => {
  if (typeof data === "string") {
    return data;
  }

  try {
    return JSON.stringify(data, null, 2);
  } catch {
    return String(data);
  }
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toLabel = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const formatPrimitive = (value: unknown): string => {
  if (value === null || value === undefined || value === "") {
    return EMPTY_VALUE;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return String(value);
};

const formatTextValue = (value: unknown): string => {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => formatTextValue(item))
      .filter((item) => item !== EMPTY_VALUE);

    return items.length > 0 ? items.join(", ") : EMPTY_VALUE;
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value)
      .map(([key, nestedValue]) => `${toLabel(key)}: ${formatTextValue(nestedValue)}`)
      .filter((item) => !item.endsWith(`: ${EMPTY_VALUE}`));

    return entries.length > 0 ? entries.join(" | ") : EMPTY_VALUE;
  }

  return formatPrimitive(value);
};

const renderHtmlValue = (value: unknown): string => {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => `<li>${renderHtmlValue(item)}</li>`)
      .join("");

    return items ? `<ul style="margin:8px 0 0 18px;padding:0;">${items}</ul>` : EMPTY_VALUE;
  }

  if (isPlainObject(value)) {
    const rows = Object.entries(value)
      .map(([key, nestedValue]) => {
        const formatted = renderHtmlValue(nestedValue);
        return `
          <tr>
            <td style="padding:8px 12px;vertical-align:top;font-weight:600;color:#1f2937;border-bottom:1px solid #e5e7eb;width:180px;">
              ${escapeHtml(toLabel(key))}
            </td>
            <td style="padding:8px 12px;vertical-align:top;color:#111827;border-bottom:1px solid #e5e7eb;">
              ${formatted}
            </td>
          </tr>
        `;
      })
      .join("");

    return rows
      ? `<table role="presentation" style="width:100%;border-collapse:collapse;">${rows}</table>`
      : EMPTY_VALUE;
  }

  return escapeHtml(formatPrimitive(value)).replace(/\n/g, "<br />");
};

const createTextBody = (data: unknown) => {
  if (!isPlainObject(data)) {
    return stringifyData(data);
  }

  const lines = Object.entries(data).map(
    ([key, value]) => `${toLabel(key)}: ${formatTextValue(value)}`
  );

  return lines.join("\n");
};

const createHtmlBody = (subject: string, data: unknown) => {
  const content = isPlainObject(data)
    ? renderHtmlValue(data)
    : `<div style="white-space:pre-wrap;color:#111827;">${escapeHtml(stringifyData(data))}</div>`;

  return `
    <html>
      <body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827;">
        <div style="max-width:760px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
          <div style="padding:20px 24px;background:#0f172a;color:#ffffff;">
            <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.75;">SES Notification</div>
            <h1 style="margin:8px 0 0;font-size:24px;line-height:1.3;">${escapeHtml(subject)}</h1>
          </div>
          <div style="padding:24px;">
            ${content}
          </div>
        </div>
      </body>
    </html>
  `;
};

const normalizeRecipients = (recipients?: string[]) => {
  const uniqueRecipients = new Set<string>();

  for (const recipient of recipients ?? DEFAULT_TO_EMAILS) {
    const email = recipient.trim();

    if (email) {
      uniqueRecipients.add(email);
    }
  }

  return [...uniqueRecipients];
};

export const sendEmail = async ({
  data,
  from,
  subject = DEFAULT_SUBJECT,
  to,
}: SendEmailInput): Promise<SendEmailResult> => {
  const recipients = normalizeRecipients(to);

  if (recipients.length === 0) {
    return {
      ok: false,
      error: new Error("No SES recipients were provided."),
    };
  }

  const params: SendEmailCommandInput = {
    Source: from?.trim() || getFromEmail(),
    Destination: {
      ToAddresses: recipients,
    },
    Message: {
      Subject: { Data: subject },
      Body: {
        Text: { Data: createTextBody(data) },
        Html: { Data: createHtmlBody(subject, data) },
      },
    },
  };

  try {
    const response = await getSesClient().send(new SendEmailCommand(params));

    return {
      ok: true,
      messageId: response.MessageId,
      response,
    };
  } catch (error) {
    const normalizedError =
      error instanceof Error ? error : new Error("Unknown SES send failure.");

    console.error("Error sending email:", normalizedError);

    return {
      ok: false,
      error: normalizedError,
    };
  }
};
