import { mailerService } from '../../mail/mailer.service';
import nodemailer from 'nodemailer';

// Mock nodemailer
jest.mock('nodemailer', () => {
  const sendMailMock = jest.fn();
  return {
    createTransport: jest.fn().mockReturnValue({
      sendMail: sendMailMock,
    }),
    __sendMailMock: sendMailMock,
  };
});

describe('MailerService', () => {
  const mockSendMail = (nodemailer as any).__sendMailMock;

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('sendMail', () => {
    it('should send email successfully and return the messageId', async () => {
      mockSendMail.mockResolvedValueOnce({ messageId: 'test-message-id' });

      const to = 'user@example.com';
      const subject = 'Test Subject';
      const message = 'Hello World';

      const result = await mailerService.sendMail(to, subject, message);

      expect(mockSendMail).toHaveBeenCalledWith({
        from: '"Notification Service" <no-reply@test.com>',
        to,
        subject,
        text: message,
      });
      expect(result).toBe('test-message-id');
    });

    it('should throw an error if sending email fails', async () => {
      const error = new Error('SMTP Error');
      mockSendMail.mockRejectedValueOnce(error);

      await expect(
        mailerService.sendMail('fail@example.com', 'Test Subject', 'Hello')
      ).rejects.toThrow('SMTP Error');
    });
  });
});
