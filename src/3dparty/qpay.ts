/* eslint-disable camelcase */
const serverConfig = {
  qpay: {
    hostMerchantV2: "https:",
    portMerchantV2: "merchant.qpay.mn",
    userName: process.env.QPAY_USERNAME,
    password: process.env.QPAY_PASSWORD,
    invoiceCode: process.env.INVOICE_CODE
  },
  domain: "https://api.bravenewmongoliatours.com"
}

class QPayRequestClass {
  async getToken() {
    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/auth/token`;
    console.log("url Qpay ->", url)
    const basicAuth = "Basic " + Buffer.from(serverConfig.qpay.userName + ":" + serverConfig.qpay.password).toString("base64");

    const response = await fetch(url, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: basicAuth
      }
    });

    if (response.status !== 200) {
      console.log("=======> \n", response.status);
      return null;
    }

    try {
      const res = await response.json();

      const accessToken = res.access_token as string;

      return accessToken;

    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }

  async refreshToken(accessToken: string) {
    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/auth/refresh`;

    const response = await fetch(url, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (response.status !== 200) {
      return null;
    }

    try {
      const res = await response.json();

      const accessToken = res.access_token;

      const refreshToken = res.refresh_token;

      return {
        accessToken: accessToken,
        refreshToken: refreshToken
      };
    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }

  async createInvoice(invoice: {
    invoiceId: string,
    description: string,
    amount: number,
  }, accessToken: string) {

    const callbackUrl = `${serverConfig.domain}/pub/payments/qpay`;

    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/invoice`;

    const response = await fetch(url, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        invoice_code: serverConfig.qpay.invoiceCode,
        sender_invoice_no: invoice.invoiceId,
        invoice_receiver_code: "terminal",
        invoice_description: invoice.description,
        amount: invoice.amount,
        callback_url: callbackUrl
      })
    });

    if (response.status !== 200) {
      return null;
    }

    try {
      const body = await response.json();

      return body;
    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }

  async cancelInvoice(invoiceId: string, accessToken: string) {
    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/invoice/${invoiceId}`;

    const response = await fetch(url, {
      method: "delete",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (response.status !== 200) {
      return null;
    }

    try {
      const body = await response.json();

      return body;
    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }

  async getPayment(paymentId: string, accessToken: string) {
    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/payment/${paymentId}`;

    const response = await fetch(url, {
      method: "get",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      }
    });

    if (response.status !== 200) {
      return null;
    }

    try {
      const body = await response.json();

      return body;
    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }

  async checkPayment(invoiceId: string, accessToken: string) {
    const url = `${serverConfig.qpay.hostMerchantV2}//${serverConfig.qpay.portMerchantV2}/v2/payment/check`;

    const response = await fetch(url, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        object_type: "INVOICE",
        object_id: invoiceId,
        offset: {
          page_number: 1,
          page_limit: 100
        }
      })
    });

    if (response.status !== 200) {
      return null;
    }

    try {
      const body = await response.json();

      return body;
    } catch (error) {
      console.log("=======> \n", error);
      return null;
    }
  }
}

export const qpayRequest = new QPayRequestClass();