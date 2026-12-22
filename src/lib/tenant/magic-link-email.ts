import { escapeHtml } from "@/lib/html-escape";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  CONTACT_WHATSAPP_HREF,
} from "@/lib/contact";

export const TENANT_MAGIC_LINK_SUBJECT = "Sign in to your Relybricks Tenant Portal";
export const TENANT_MAGIC_LINK_LOGO_URL =
  "https://relybricks.com/images/relybricks-email-logo.png";
export const TENANT_MAGIC_LINK_REPLY_TO = CONTACT_EMAIL;
export const DEFAULT_TENANT_MAGIC_LINK_FROM =
  "Relybricks Property Management <info@relybricks.com>";

export type TenantMagicLinkEmailInput = {
  tenantName: string | null;
  propertyLabel: string | null;
  signInUrl: string;
  otpCode: string | null;
};

export type TenantMagicLinkEmailContent = {
  subject: string;
  html: string;
  text: string;
};

export function tenantMagicLinkFromEmail(): string {
  const configured =
    process.env.RESEND_FROM_EMAIL?.trim() || process.env.RESEND_FROM?.trim();
  return configured || DEFAULT_TENANT_MAGIC_LINK_FROM;
}

function greetingName(tenantName: string | null): string {
  const name = tenantName?.trim();
  return name || "there";
}

function propertySentence(propertyLabel: string | null, escape: boolean): string {
  const label = propertyLabel?.trim() ?? "";
  if (!label) {
    return "You requested a secure one-time sign-in link to the Relybricks Tenant Portal.";
  }
  const rendered = escape ? escapeHtml(label) : label;
  return `You requested a secure one-time sign-in link to the Relybricks Tenant Portal for ${rendered}.`;
}

export function buildTenantMagicLinkEmail(
  input: TenantMagicLinkEmailInput,
): TenantMagicLinkEmailContent {
  const name = greetingName(input.tenantName);
  const htmlName = escapeHtml(name);
  const htmlUrl = escapeHtml(input.signInUrl);
  const htmlOtp = input.otpCode ? escapeHtml(input.otpCode) : "";
  const htmlProperty = propertySentence(input.propertyLabel, true);
  const textProperty = propertySentence(input.propertyLabel, false);

  const otpHtml = htmlOtp
    ? `<p style="margin:18px 0 0 0; font-size:14px; line-height:22px; color:#334155;">If you prefer, enter this 6-digit code on the tenant sign-in page: <strong style="letter-spacing:1px; color:#0f172a;">${htmlOtp}</strong></p>`
    : "";
  const otpText = input.otpCode
    ? `\nIf you prefer, enter this 6-digit code on the tenant sign-in page: ${input.otpCode}\n`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${TENANT_MAGIC_LINK_SUBJECT}</title>
</head>
<body style="margin:0; padding:0; background-color:#f8fafc; -webkit-text-size-adjust:100%;">
  <div style="display:none; max-height:0; overflow:hidden; font-size:1px; line-height:1px; color:#f8fafc;">
    Your one-time Relybricks Tenant Portal sign-in link is ready.
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; width:100%; background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
          <tr>
            <td align="center" style="background-color:#0f172a; padding:28px 32px 22px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff; border-radius:12px;">
                <tr>
                  <td align="center" style="padding:12px 18px;">
                    <img src="${TENANT_MAGIC_LINK_LOGO_URL}" width="132" height="131" alt="Relybricks Property Management" style="display:block; width:132px; height:auto; border:0; outline:none; text-decoration:none;">
                  </td>
                </tr>
              </table>
              <p style="margin:16px 0 0 0; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size:13px; line-height:18px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase; color:#f4a41d;">Tenant Portal</p>
            </td>
          </tr>
          <tr>
            <td style="height:4px; line-height:4px; font-size:0; background-color:#e18f0a;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:32px 36px 8px 36px; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color:#334155;">
              <h1 style="margin:0 0 16px 0; font-family:'Sora', 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size:24px; line-height:32px; font-weight:700; color:#0f172a;">Sign in to your tenant portal</h1>
              <p style="margin:0 0 14px 0; font-size:16px; line-height:26px; color:#0f172a; font-weight:500;">Hi ${htmlName},</p>
              <p style="margin:0 0 14px 0; font-size:15px; line-height:25px; color:#334155;">${htmlProperty}</p>
              <p style="margin:0 0 22px 0; font-size:15px; line-height:25px; color:#334155;">Use the button below to open your tenancy, rent receipts, and documents. This link expires automatically and can only be used once.</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
                <tr>
                  <td align="center" bgcolor="#e18f0a" style="border-radius:8px; background-color:#e18f0a;">
                    <a href="${htmlUrl}" style="display:inline-block; padding:13px 26px; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size:15px; line-height:20px; font-weight:700; color:#0f172a; text-decoration:none; border-radius:8px; background-color:#e18f0a;">Sign in to Tenant Portal</a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px 0; font-size:13px; line-height:21px; color:#64748b;">If the button does not work, copy and paste this link into your browser:</p>
              <p style="margin:0; font-size:13px; line-height:21px; word-break:break-all;"><a href="${htmlUrl}" style="color:#b66f07; text-decoration:underline;">${htmlUrl}</a></p>
              ${otpHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:8px 36px 28px 36px; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#fffbeb; border-left:4px solid #e18f0a; border-radius:6px;">
                <tr>
                  <td style="padding:14px 16px; font-size:14px; line-height:22px; color:#334155;">
                    This link expires automatically and can only be used once. If you didn&rsquo;t request this email, you can safely ignore it.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 36px 28px 36px; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size:14px; line-height:22px; color:#334155;">
              <p style="margin:0;">With warm regards,</p>
              <p style="margin:10px 0 0 0; font-weight:600; color:#0f172a;">Relybricks Property Management</p>
              <p style="margin:0;"><a href="mailto:${CONTACT_EMAIL}" style="color:#334155; text-decoration:none;">${CONTACT_EMAIL}</a> &nbsp;|&nbsp; <a href="${CONTACT_PHONE_TEL}" style="color:#334155; text-decoration:none;">${CONTACT_PHONE_DISPLAY}</a> &nbsp;|&nbsp; <a href="https://relybricks.com" style="color:#b66f07; text-decoration:none; font-weight:500;">relybricks.com</a></p>
              <p style="margin:6px 0 0 0;"><a href="${CONTACT_WHATSAPP_HREF}" style="color:#b66f07; text-decoration:none;">WhatsApp ${CONTACT_PHONE_DISPLAY}</a></p>
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color:#0f172a; padding:16px 32px; font-family:'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size:12px; line-height:18px; color:#cbd5e1;">
              Relybricks Property Management &middot; Chennai, India<br>
              <a href="https://relybricks.com" style="color:#f4a41d; text-decoration:none;">relybricks.com</a>
              &nbsp;&middot;&nbsp;
              <a href="mailto:${CONTACT_EMAIL}" style="color:#f4a41d; text-decoration:none;">${CONTACT_EMAIL}</a>
              &nbsp;&middot;&nbsp;
              ${CONTACT_PHONE_DISPLAY}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `RELYBRICKS PROPERTY MANAGEMENT
Tenant Portal

Hi ${name},

${textProperty}

Use this one-time sign-in link to open your tenancy, rent receipts, and documents:
${input.signInUrl}
${otpText}
This link expires automatically and can only be used once. If you didn't request this email, you can safely ignore it.

Relybricks Property Management
${CONTACT_EMAIL} | ${CONTACT_PHONE_DISPLAY} | relybricks.com
WhatsApp: ${CONTACT_PHONE_DISPLAY}
`;

  return {
    subject: TENANT_MAGIC_LINK_SUBJECT,
    html,
    text,
  };
}
