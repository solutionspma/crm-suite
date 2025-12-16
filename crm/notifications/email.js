import nodemailer from 'nodemailer';
import { getTemplate } from './templates.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

export async function sendEmail({ to, subject, template, data, html }) {
  const emailHtml = html || getTemplate(template, data);
  
  const mailOptions = {
    from: `"Pitch Marketing" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html: emailHtml
  };
  
  try {
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent:', result.messageId);
    return result;
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
}

export async function sendBulkEmail(recipients, subject, template, data) {
  const results = [];
  
  for (const recipient of recipients) {
    try {
      const result = await sendEmail({
        to: recipient.email,
        subject,
        template,
        data: { ...data, recipient }
      });
      results.push({ email: recipient.email, success: true, result });
    } catch (error) {
      results.push({ email: recipient.email, success: false, error });
    }
  }
  
  return results;
}
