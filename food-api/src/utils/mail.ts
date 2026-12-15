import { createTransport, type Transporter } from "nodemailer";

// Gmail by default: MAIL_USER is the address, MAIL_PASSWORD an "app password" (not the account password).
const user = () => (process.env.MAIL_USER || "").trim();
const pass = () => (process.env.MAIL_PASSWORD || "").replace(/\s/g, "");

/** Emails are sent only when the mailbox is set in the environment. */
export const mailEnabled = () => user() !== "" && pass() !== "";

let transporter: Transporter | undefined;
const getTransporter = () => {
  if (!transporter) {
    const host = process.env.MAIL_HOST || "smtp.gmail.com";
    const port = Number(process.env.MAIL_PORT) || 465;
    transporter = createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port !== 465 && host !== "localhost",
      auth: { user: user(), pass: pass() },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 10_000,
    });
  }
  return transporter;
};

export const sendMail = (m: { to: string; subject: string; text: string; html: string }) =>
  getTransporter().sendMail({
    ...m,
    from: { name: "Hudul Guun", address: user() },
    // As an object, so one address can never be read as a list of addresses.
    to: { name: "", address: m.to },
  });
