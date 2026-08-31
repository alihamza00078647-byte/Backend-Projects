



export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}


export function getOTPHtml(otp) {
    return `
        <html>
            <body>
                <h1>Your OTP is:</h1>
                <p>${otp}</p>
            </body>
        </html>
    `;
}