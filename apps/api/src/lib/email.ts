import nodemailer from 'nodemailer';
import type { Order } from '@prisma/client';

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendOrderConfirmation(order: Order & { items: any[]; address: any }) {
  const emailHtml = `
    <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1a1a1a;">אישור הזמנה #${order.orderNumber}</h1>
      <p>שלום ${order.address?.name ?? order.email},</p>
      <p>תודה על הזמנתך! קיבלנו את ההזמנה שלך ונעדכן אותך בהקדם.</p>
      <h2>פרטי ההזמנה:</h2>
      <table style="width:100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f5f5f5;">
            <th style="padding: 8px; text-align: right; border: 1px solid #ddd;">מוצר</th>
            <th style="padding: 8px; text-align: right; border: 1px solid #ddd;">כמות</th>
            <th style="padding: 8px; text-align: right; border: 1px solid #ddd;">מחיר</th>
          </tr>
        </thead>
        <tbody>
          ${order.items.map((item) => `
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">${item.name}${item.size ? ` (${item.size})` : ''}${item.color ? ` - ${item.color}` : ''}</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
              <td style="padding: 8px; border: 1px solid #ddd;">₪${(item.price / 100).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <p><strong>סכום ביניים:</strong> ₪${(order.subtotal / 100).toFixed(2)}</p>
      <p><strong>משלוח:</strong> ${order.shippingCost === 0 ? 'חינם' : `₪${(order.shippingCost / 100).toFixed(2)}`}</p>
      <p><strong>סה"כ לתשלום:</strong> ₪${(order.total / 100).toFixed(2)}</p>
      <br/>
      <p>בברכה,<br/>צוות זול ספורט</p>
    </div>
  `;

  const t = getTransporter();

  if (t) {
    try {
      await t.sendMail({
        from: process.env.EMAIL_FROM ?? 'noreply@zolsport.co.il',
        to: order.email,
        subject: `אישור הזמנה #${order.orderNumber} - זול ספורט`,
        html: emailHtml,
      });
      console.log(`📧 Order confirmation email sent to ${order.email}`);
    } catch (err) {
      console.error('Email send failed:', err);
    }
  } else {
    // Log to console as fallback
    console.log('\n📧 ORDER CONFIRMATION EMAIL (console fallback):');
    console.log(`To: ${order.email}`);
    console.log(`Order: #${order.orderNumber}`);
    console.log(`Total: ₪${(order.total / 100).toFixed(2)}`);
    console.log('─────────────────────────────────────\n');
  }
}
