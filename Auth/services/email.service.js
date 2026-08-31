import nodemailer from "nodemailer";
import config from "../src/config/config.js";


const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: config.GOOGLE_USER,
        clientId: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        refreshToken: config.GOOGLE_REFRESH_TOKEN,
    },
})


// verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error("Error occurred while verifying email transporter:", error);
    } else {
        console.log("Email transporter is ready to send emails.");
    }
});


export const sendEmail = async (to, subject, text, html) => {
    try {
        
        const info = await transporter.sendMail({
            from: `Name ${config.GOOGLE_USER}`, //sender address
            to, //list of receiver
            subject, // subject line
            text,   // plain text line
            html,    // html body
        });

        console.log("Message Send: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));

    } catch (error) {
        console.error("Error occurred while sending email:", error);
    }
}