import { Resend } from 'resend'
import EnvConfig from '@/config/env'

export const resend = new Resend(EnvConfig.resendApiKey)

export interface EmailData {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
}

export const sendEmail = async (data: EmailData) => {
  try {
    const result = await resend.emails.send({
      from: data.from || 'Arsenal Sell <noreply@arsenal-sell.com>',
      to: data.to,
      subject: data.subject,
      html: data.html,
      text: data.text,
    })
    return result
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}