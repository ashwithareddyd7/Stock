
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST,
  port: Number(process.env.BREVO_SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
});

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
) {
  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Reset your Inventory SaaS password",
    text: `You requested a password reset. Open this link to reset your password: ${resetUrl}\n\nThis link expires in 15 minutes. If you did not request this, ignore this email.`,
    html: `
      <h2>Password Reset</h2>
      <p>You requested a password reset for your Inventory SaaS account.</p>
      <p><a href="${resetUrl}">Reset your password</a></p>
      <p>This link expires in 15 minutes.</p>
      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
}

export async function sendOrganizationInviteEmail(
  email: string,
  organizationName: string,
  inviteUrl: string
) {
  const safeOrganizationName = organizationName.replace(
    /[&<>"']/g,
    (character) => {
      switch (character) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    }
  );

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "You have been invited to join a Stock workspace",
    text: `You have been invited to join ${organizationName}. Accept the invitation here: ${inviteUrl}`,
    html: `
      <h2>Workspace invitation</h2>
      <p>You have been invited to join ${safeOrganizationName}.</p>
      <p><a href="${inviteUrl}">Accept invitation</a></p>
    `,
  });
}
