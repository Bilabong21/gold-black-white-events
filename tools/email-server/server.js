const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const FROM = process.env.FROM_EMAIL || 'no-reply@example.org';

let transporter = null;
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: SMTP_PORT == 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
}

app.post('/send-otp', async (req, res) => {
  const { email, otp, subject, text } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'missing email or otp' });
  const bodyText = text || `Your verification code is: ${otp}`;
  const mail = { from: FROM, to: email, subject: subject || 'Your verification code', text: bodyText };
  if (!transporter) {
    return res.json({ ok: true, note: 'smtp not configured', otp });
  }
  try {
    await transporter.sendMail(mail);
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: e.message, otp });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Email server listening on http://localhost:${port}`));
