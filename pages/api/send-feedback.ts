import type { NextApiRequest, NextApiResponse } from 'next'
import nodemailer from 'nodemailer'

export default async function handler(req:NextApiRequest, res:NextApiResponse){
  if (req.method !== 'POST') return res.status(405).end();
  const { to, email, subject, text, body, message } = req.body || {};
  const finalTo = to || email;
  const finalSubject = subject || 'Success Tutoring Feedback';
  const finalText = text || body || message || '';

  if (!finalTo) return res.status(400).json({ ok:false, error:'Missing recipient' });

  try {
    const user = process.env.MAIL_USER!;
    const pass = process.env.MAIL_PASS!;
    const replyTo = process.env.REPLY_TO || user;

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });

    await transporter.sendMail({
      from: `${process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring'} <${user}>`,
      to: finalTo,
      subject: finalSubject,
      text: finalText,
      replyTo
    });

    return res.status(200).json({ ok:true });
  } catch (err:any){
    return res.status(500).json({ ok:false, error: err?.message || 'Mail send failed' });
  }
}
