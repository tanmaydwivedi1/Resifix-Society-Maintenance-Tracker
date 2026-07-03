import nodemailer from 'nodemailer';
import { prisma } from './db';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  let transporter;
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || 'Society Maintenance <noreply@society-tracker.com>';

  try {
    if (host && user && pass) {
      // Use configured SMTP
      transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
    } else {
      // Fallback: create mock/test Ethereal account
      // For development, we log to console and simulate success
      console.log('--- EMAIL SENT (MOCK/SIMULATION) ---');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Content:\n${html.replace(/<[^>]*>/g, '')}`);
      console.log('------------------------------------');
      
      // Log to database as SENT
      await prisma.notificationLog.create({
        data: {
          recipientEmail: to,
          subject,
          content: html,
          status: 'SENT',
        },
      });
      return { success: true, mock: true };
    }

    // Send the email using Nodemailer
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    console.log(`Email successfully sent: ${info.messageId}`);
    if (host === 'smtp.ethereal.email') {
      console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    // Log to database as SENT
    await prisma.notificationLog.create({
      data: {
        recipientEmail: to,
        subject,
        content: html,
        status: 'SENT',
      },
    });

    return { success: true, messageId: info.messageId };
  } catch (error: any) {
    console.error('Failed to send email:', error);
    
    // Log to database as FAILED with error description
    try {
      await prisma.notificationLog.create({
        data: {
          recipientEmail: to,
          subject,
          content: html,
          status: 'FAILED',
          error: error.message || String(error),
        },
      });
    } catch (dbErr) {
      console.error('Failed to write failure log to database:', dbErr);
    }

    return { success: false, error };
  }
}
