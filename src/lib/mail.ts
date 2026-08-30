import "server-only";

type MailResult = { ok: boolean; mode: "resend" | "dev"; devLink?: string };

/**
 * إرسال بريد حقيقي عبر Resend عند توفر مفتاح، وإلا «وضع تطوير» يعيد الرابط.
 * استبدله بموفّر SMTP/Email آخر (SendGrid, SES...) بنفس الواجهة.
 */
export async function sendPasswordReset(email: string, token: string): Promise<MailResult> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://wasla.me";
  const link = `${base}/reset-password?token=${token}`;

  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM ?? "وصلة <no-reply@wasla.me>",
          to: [email],
          subject: "استعادة كلمة المرور — وصلة",
          html: `<div style="font-family:system-ui;direction:rtl;text-align:right;max-width:480px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:16px">
            <h2 style="color:#7c3aed">وصلة</h2>
            <p>مرحباً،</p>
            <p>استلمنا طلباً لاستعادة كلمة مرور حسابك. اضغط الرابط التالي خلال 30 دقيقة:</p>
            <p style="margin:20px 0"><a href="${link}" style="background:#7c3aed;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">إعادة تعيين كلمة المرور</a></p>
            <p style="color:#666;font-size:13px">إذا لم تطلب ذلك، تجاهل هذا البريد.</p>
          </div>`,
        }),
      });
      if (!res.ok) throw new Error("send failed");
      return { ok: true, mode: "resend" };
    } catch (err) {
      console.error("resend email error", err);
    }
  }

  return { ok: true, mode: "dev", devLink: link };
}
