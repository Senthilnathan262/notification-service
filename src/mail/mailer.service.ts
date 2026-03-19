import nodemailer from "nodemailer";
import { config } from "../config/env.config";
import { logger } from "../utils/logger";

class MailerService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.SMTP_HOST || "smtp.ethereal.email",
      port: config.SMTP_PORT || 587,
      auth:
        config.SMTP_USER && config.SMTP_PASS
          ? { user: config.SMTP_USER, pass: config.SMTP_PASS }
          : undefined,
    });
  }

  async sendMail(
    to: string,
    subject: string,
    message: string,
  ): Promise<string> {
    const info = await this.transporter.sendMail({
      from: '"Notification Service" <no-reply@test.com>',
      to,
      subject,
      text: message,
    });

    logger.info(`✉️ Email sent to ${to}: ${info.messageId}`);

    return info.messageId;
  }
}

export const mailerService = new MailerService();
