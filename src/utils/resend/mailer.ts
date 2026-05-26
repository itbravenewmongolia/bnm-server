import { Resend } from "resend";
import { config } from "../../config";

type SendResendEmailInput = {
  to: string;
  subject: string;
  html: string;
  from?: string;
};

export type SendResendEmailResult =
  | {
    ok: true;
    data: unknown;
  }
  | {
    ok: false;
    error: Error;
  };

let resendClient: Resend | null = null;

const getResendClient = () => {
  if (!resendClient) {
    resendClient = new Resend(config.RESEND_API_KEY);
  }

  return resendClient;
};

export const sendResendEmail = async ({
  to,
  subject,
  html,
  from = "noreply@bravenewmongoliatours.com",
}: SendResendEmailInput): Promise<SendResendEmailResult> => {
  try {
    const data = await getResendClient().emails.send({
      from,
      to,
      subject,
      html,
    });

    return {
      ok: true,
      data,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error : new Error("Unknown Resend send failure."),
    };
  }
};
