/**
 * Supabase Edge Function: Send Receipt Email
 * 
 * Professional Japanese receipt email delivery with retry mechanisms
 * Cultural compliance: 税込 pricing, お客様 terminology, polite keigo
 * Performance target: <3s delivery time with retry logic
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

/**
 * Email receipt request payload
 */
interface EmailReceiptRequest {
  recipientEmail: string
  customerName?: string
  receiptData: {
    receiptNumber: string
    transactionId: string
    customerName?: string
    customerEmail?: string
    items: Array<{
      name: string
      quantity: number
      unitPrice: number
      totalPrice: number
      type: 'service' | 'product'
    }>
    totalAmount: number
    paymentMethod: string
    createdAt: string
    salonName: string
    staffName: string
  }
  receiptUrl?: string
  salonName: string
}

/**
 * Email delivery result
 */
interface EmailDeliveryResult {
  success: boolean
  messageId?: string
  error?: string
  deliveryTime: number
  retryCount: number
}

/**
 * Email template for Japanese business receipt
 */
const createReceiptEmailTemplate = (data: EmailReceiptRequest): {
  subject: string
  html: string
  text: string
} => {
  const { receiptData, customerName, salonName } = data
  const customerDisplayName = customerName || receiptData.customerName || 'お客様'
  
  const subject = `【${salonName}】領収書のご送付 - ${receiptData.receiptNumber}`
  
  const html = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>領収書 - ${receiptData.receiptNumber}</title>
    <style>
        body {
            font-family: 'Hiragino Sans', 'Noto Sans CJK JP', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
            font-weight: bold;
        }
        .salon-name {
            font-size: 18px;
            margin-top: 8px;
            opacity: 0.9;
        }
        .content {
            padding: 30px 20px;
        }
        .greeting {
            font-size: 16px;
            margin-bottom: 20px;
            color: #333;
        }
        .receipt-info {
            background-color: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            border-left: 4px solid #667eea;
        }
        .receipt-info h3 {
            margin: 0 0 15px 0;
            color: #333;
            font-size: 18px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            padding: 4px 0;
        }
        .info-label {
            font-weight: 600;
            color: #555;
        }
        .info-value {
            color: #333;
            text-align: right;
        }
        .items-section {
            margin: 25px 0;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            background-color: #fff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .items-table th {
            background-color: #f1f3f4;
            padding: 12px 8px;
            text-align: left;
            font-weight: 600;
            color: #333;
            border-bottom: 2px solid #e0e0e0;
        }
        .items-table td {
            padding: 10px 8px;
            border-bottom: 1px solid #f0f0f0;
        }
        .items-table tr:last-child td {
            border-bottom: none;
        }
        .item-name {
            font-weight: 500;
        }
        .amount {
            text-align: right;
            font-weight: 500;
        }
        .total-section {
            background-color: #f8f9fa;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            font-size: 16px;
        }
        .final-total {
            border-top: 2px solid #333;
            padding-top: 12px;
            margin-top: 12px;
            font-weight: bold;
            font-size: 18px;
            color: #333;
        }
        .payment-info {
            background-color: #e8f5e8;
            border-radius: 8px;
            padding: 15px;
            margin: 20px 0;
        }
        .download-section {
            text-align: center;
            margin: 30px 0;
        }
        .download-button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-weight: 600;
            font-size: 16px;
            transition: transform 0.2s;
        }
        .download-button:hover {
            transform: translateY(-1px);
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            font-size: 14px;
            line-height: 1.5;
        }
        .footer .thank-you {
            font-weight: 600;
            color: #333;
            margin-bottom: 10px;
        }
        .tax-notice {
            background-color: #e8f5e8;
            padding: 10px;
            border-radius: 4px;
            margin: 15px 0;
            font-size: 13px;
            color: #2e7d32;
            text-align: center;
        }
        .contact-info {
            margin-top: 20px;
            padding-top: 15px;
            border-top: 1px solid #e0e0e0;
            font-size: 13px;
            color: #666;
        }
        
        @media (max-width: 600px) {
            .email-container {
                margin: 0;
                border-radius: 0;
            }
            .content {
                padding: 20px 15px;
            }
            .items-table th,
            .items-table td {
                padding: 8px 4px;
                font-size: 13px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>領収書のご送付</h1>
            <div class="salon-name">${salonName}</div>
        </div>
        
        <div class="content">
            <div class="greeting">
                ${customerDisplayName}
                <br><br>
                いつもご利用いただき、誠にありがとうございます。<br>
                ご利用いただきましたサービスの領収書をお送りいたします。
            </div>
            
            <div class="receipt-info">
                <h3>領収書情報</h3>
                <div class="info-row">
                    <span class="info-label">領収書番号:</span>
                    <span class="info-value">${receiptData.receiptNumber}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">発行日:</span>
                    <span class="info-value">${new Intl.DateTimeFormat('ja-JP', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }).format(new Date(receiptData.createdAt))}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">担当スタッフ:</span>
                    <span class="info-value">${receiptData.staffName}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">お支払い方法:</span>
                    <span class="info-value">${translatePaymentMethod(receiptData.paymentMethod)}</span>
                </div>
            </div>
            
            <div class="items-section">
                <h3>サービス・商品明細</h3>
                <table class="items-table">
                    <thead>
                        <tr>
                            <th>項目</th>
                            <th style="text-align: center;">数量</th>
                            <th style="text-align: right;">単価</th>
                            <th style="text-align: right;">金額</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${receiptData.items.map(item => `
                            <tr>
                                <td class="item-name">${item.name}</td>
                                <td style="text-align: center;">${item.quantity}</td>
                                <td class="amount">${formatPrice(item.unitPrice)}</td>
                                <td class="amount">${formatPrice(item.totalPrice)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="total-section">
                <div class="total-row">
                    <span>小計:</span>
                    <span>${formatPrice(Math.floor(receiptData.totalAmount / 1.1), false)}</span>
                </div>
                <div class="total-row">
                    <span>消費税 (10%):</span>
                    <span>${formatPrice(receiptData.totalAmount - Math.floor(receiptData.totalAmount / 1.1), false)}</span>
                </div>
                <div class="total-row final-total">
                    <span>合計 (税込):</span>
                    <span>${formatPrice(receiptData.totalAmount)}</span>
                </div>
            </div>
            
            ${data.receiptUrl ? `
            <div class="download-section">
                <a href="${data.receiptUrl}" class="download-button">
                    PDF領収書をダウンロード
                </a>
            </div>
            ` : ''}
            
            <div class="tax-notice">
                ※表示価格は全て税込価格です
            </div>
        </div>
        
        <div class="footer">
            <div class="thank-you">
                この度はご来店いただき、ありがとうございました。
            </div>
            <div>
                またのご来店を心よりお待ちしております。<br>
                お客様にご満足いただけるよう、スタッフ一同努めさせていただきます。
            </div>
            
            <div class="contact-info">
                <strong>${salonName}</strong><br>
                このメールは自動送信されています。<br>
                ご不明な点がございましたら、直接サロンまでお問い合わせください。
            </div>
        </div>
    </div>
</body>
</html>
  `
  
  const text = `
${customerDisplayName}

いつもご利用いただき、誠にありがとうございます。
ご利用いただきましたサービスの領収書をお送りいたします。

【領収書情報】
領収書番号: ${receiptData.receiptNumber}
発行日: ${new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(receiptData.createdAt))}
担当スタッフ: ${receiptData.staffName}
お支払い方法: ${translatePaymentMethod(receiptData.paymentMethod)}

【サービス・商品明細】
${receiptData.items.map(item => 
  `${item.name} × ${item.quantity} = ${formatPrice(item.totalPrice)}`
).join('\n')}

【お支払い合計】
小計: ${formatPrice(Math.floor(receiptData.totalAmount / 1.1), false)}
消費税 (10%): ${formatPrice(receiptData.totalAmount - Math.floor(receiptData.totalAmount / 1.1), false)}
合計 (税込): ${formatPrice(receiptData.totalAmount)}

※表示価格は全て税込価格です

この度はご来店いただき、ありがとうございました。
またのご来店を心よりお待ちしております。

${salonName}
  `
  
  return { subject, html, text }
}

/**
 * Format price with Japanese currency and tax inclusion
 */
const formatPrice = (amount: number, includeTax = true): string => {
  const taxAmount = includeTax ? amount : amount
  const formattedAmount = new Intl.NumberFormat('ja-JP').format(taxAmount)
  const taxLabel = includeTax ? '税込' : '税抜'
  
  return `¥${formattedAmount} (${taxLabel})`
}

/**
 * Translate payment method to Japanese
 */
const translatePaymentMethod = (method: string): string => {
  const translations: Record<string, string> = {
    'cash': '現金',
    'card': 'クレジットカード',
    'digital': 'デジタル決済'
  }
  return translations[method] || method
}

/**
 * Send email with retry mechanism
 */
const sendEmailWithRetry = async (
  emailData: {
    to: string
    subject: string
    html: string
    text: string
  },
  maxRetries = 3
): Promise<EmailDeliveryResult> => {
  const startTime = Date.now()
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Using a placeholder email service - replace with actual service
      // Example: SendGrid, AWS SES, or other email service
      const emailServiceUrl = Deno.env.get('EMAIL_SERVICE_URL')
      const emailApiKey = Deno.env.get('EMAIL_API_KEY')
      
      if (!emailServiceUrl || !emailApiKey) {
        throw new Error('Email service configuration missing')
      }
      
      const response = await fetch(emailServiceUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${emailApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: emailData.to,
          subject: emailData.subject,
          html: emailData.html,
          text: emailData.text,
          from: Deno.env.get('SALON_EMAIL') || 'noreply@salon.jp'
        })
      })
      
      if (!response.ok) {
        throw new Error(`Email service error: ${response.status} ${response.statusText}`)
      }
      
      const result = await response.json()
      
      return {
        success: true,
        messageId: result.messageId || result.id,
        deliveryTime: Date.now() - startTime,
        retryCount: attempt - 1
      }
      
    } catch (error) {
      lastError = error as Error
      console.error(`Email delivery attempt ${attempt} failed:`, error)
      
      // Wait before retry (exponential backoff)
      if (attempt < maxRetries) {
        const waitTime = Math.pow(2, attempt - 1) * 1000 // 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
  }
  
  return {
    success: false,
    error: lastError?.message || 'Email delivery failed after all retries',
    deliveryTime: Date.now() - startTime,
    retryCount: maxRetries
  }
}

/**
 * Main Edge Function handler
 */
serve(async (req) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Validate request method
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Parse request body
    const requestData: EmailReceiptRequest = await req.json()
    
    // Validate required fields
    if (!requestData.recipientEmail || !requestData.receiptData) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(requestData.recipientEmail)) {
      return new Response(
        JSON.stringify({ error: 'Invalid email format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create email template
    const emailTemplate = createReceiptEmailTemplate(requestData)
    
    // Send email with retry mechanism
    const result = await sendEmailWithRetry({
      to: requestData.recipientEmail,
      subject: emailTemplate.subject,
      html: emailTemplate.html,
      text: emailTemplate.text
    })

    // Log the result for monitoring
    console.log(`Email delivery result:`, {
      success: result.success,
      deliveryTime: result.deliveryTime,
      retryCount: result.retryCount,
      recipient: requestData.recipientEmail
    })

    // Return result
    return new Response(
      JSON.stringify(result),
      { 
        status: result.success ? 200 : 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Edge function error:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})