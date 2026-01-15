const Contact = require('../models/Contact');
const Settings = require('../models/Settings');

exports.createContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message, website } = req.body || {};

    // Honeypot - if filled, pretend success to discourage bots
    if (website && String(website).trim() !== '') {
      return res.redirect('/contact?sent=1');
    }

    if (!name || !email || !message) {
      return res.status(400).render('pages/error', {
        title: 'Invalid submission',
        message: 'Please provide name, email, and message.'
      });
    }

    const source = req.body._source || (req.headers.referer && req.headers.referer.includes('/contact') ? 'contact' : 'home');
    const page = req.headers.referer || '';
    const userAgent = req.headers['user-agent'] || '';

    await Contact.create({
      name,
      email,
      phone,
      subject,
      message,
      source,
      page,
      userAgent
    });

    // Optional email notification
    try {
      if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        // Lazy require nodemailer to avoid hard dependency
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587', 10),
          secure: String(process.env.SMTP_SECURE || 'false') === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        const siteSettings = res.locals.settings || (await Settings.getSettings());
        // Always notify marketing, falling back to env override if provided
        const toEmail = process.env.CONTACT_NOTIFY || 'marketing@kma-sy.com';
        // Always send from the official info inbox (header), with env override if needed
        const fromEmail = process.env.SMTP_FROM || 'info@kma-sy.com';
        await transporter.sendMail({
          from: fromEmail,
          to: toEmail,
          subject: subject ? `[Contact] ${subject}` : '[Contact] New inquiry',
          text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || ''}\nSource: ${source}\nPage: ${page}\n\nMessage:\n${message}`
        });
      }
    } catch (mailErr) {
      console.warn('Contact notification email skipped/failed:', mailErr.message);
    }

    const back = req.headers.referer || '/contact';
    const hasHash = back.includes('#');
    const url = new URL(back, `${req.protocol}://${req.get('host')}`);
    url.searchParams.set('sent', '1');
    const redirectTo = hasHash ? `${url.pathname}${url.search}${url.hash}` : url.pathname + url.search;
    return res.redirect(redirectTo);
  } catch (err) {
    console.error('Contact submission error:', err);
    return res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Failed to submit your message. Please try again later.'
    });
  }
};


