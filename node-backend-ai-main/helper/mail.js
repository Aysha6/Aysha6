import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMPT_HOST,
    port: process.env.SMPT_PORT,
    auth:{
        user: process.env.SMPT_USER,
        pass: process.env.SMPT_PASS
    }
});

export default transporter