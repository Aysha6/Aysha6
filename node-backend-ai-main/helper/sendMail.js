import mail from './mail.js';

export async function sendEmail(email, subject, text) {
    const mailOptions = {
        from: process.env.SENDER_MAIL,
        to: email,
        subject: subject,
        text: text
    };
    await mail.sendMail(mailOptions);
}
