import nodemailer from 'nodemailer'
import { EventEmitter } from 'node:events'

export const SendEmailService = async (
{
    to,
    subject,
    html,
    cc,
    attachments=[]
}
) => {
    try {
        const transporter = nodemailer.createTransport({
            host:'smtp.gmail.com',//localhost
            port:465,
            secure:true,
            auth:{
                user:process.env.EMAIL_USER,
                pass:process.env.EMAIL_PASS
            },
            // tls:{
            //     rejectUnauthorized:false
            // }
        })

        const info = await transporter.sendMail({
        from: `"NO-REPLY" <${process.env.EMAIL_USER}>`,
        to,
        cc,
        subject,
        html,
        attachments
        })
        return info
    } catch (error) { 
        console.log('Error in sending Email',error);
        return error;
    }
}


export const EmailEvent = new EventEmitter();


EmailEvent.on('SendEmail', (...args)=> {
    const {subject,html,email,cc , attachments=[]} = args[0];
        SendEmailService({
                subject,
                html,
                to:email,
                cc,
                attachments
            })
            
})