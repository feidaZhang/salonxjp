/**
 * Welcome Customer Email Template
 * Japanese cultural compliance template with beautiful design
 */

export const welcomeCustomerTemplate = `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ご登録ありがとうございます</title>
    <style>
        /* Japanese email design with cultural compliance - Welcome Template */
        body {
            font-family: 'Hiragino Kaku Gothic Pro', 'ヒラギノ角ゴ Pro W3', 'Meiryo', 'メイリオ', sans-serif;
            line-height: 1.7;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f8f9fa;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%);
            color: #ffffff;
            padding: 40px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 400;
            letter-spacing: 1.5px;
            position: relative;
            z-index: 2;
        }
        
        .welcome-badge {
            background-color: #ffffff;
            color: #ff6b6b;
            padding: 8px 20px;
            border-radius: 25px;
            font-size: 14px;
            font-weight: 600;
            letter-spacing: 0.5px;
            margin-bottom: 15px;
            display: inline-block;
            position: relative;
            z-index: 2;
        }
        
        .content {
            padding: 40px;
        }
        
        .greeting {
            font-size: 18px;
            margin-bottom: 30px;
            color: #555;
            text-align: center;
        }
        
        .customer-name {
            font-weight: bold;
            color: #ff6b6b;
            font-size: 22px;
        }
        
        .welcome-message {
            background: linear-gradient(135deg, #fff5f5 0%, #ffe6e6 100%);
            border-left: 4px solid #ff6b6b;
            padding: 30px;
            margin: 30px 0;
            border-radius: 0 12px 12px 0;
            text-align: center;
        }
        
        .welcome-message h2 {
            margin: 0 0 20px 0;
            color: #d63031;
            font-size: 20px;
            font-weight: 600;
        }
        
        .footer {
            background-color: #2d3436;
            color: #ffffff;
            padding: 30px 40px;
            text-align: center;
        }
        
        .footer-message {
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.7;
        }
        
        .salon-signature {
            font-size: 18px;
            font-weight: 500;
            color: #ff6b6b;
            margin: 20px 0;
        }
        
        /* Responsive design for mobile */
        @media only screen and (max-width: 600px) {
            .header, .content, .footer {
                padding: 25px 20px;
            }
            
            .header h1 {
                font-size: 24px;
            }
            
            .customer-name {
                font-size: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="welcome-badge">新規ご登録</div>
            <h1>ようこそ {{salonName}} へ</h1>
        </div>
        
        <!-- Main Content -->
        <div class="content">
            <!-- Greeting -->
            <div class="greeting">
                <span class="customer-name">{{customerName}} 様</span><br>
                この度は {{salonName}} にご登録いただき<br>
                誠にありがとうございます
            </div>
            
            <!-- Welcome Message -->
            <div class="welcome-message">
                <h2>心より歓迎いたします</h2>
                <p>
                    {{customerName}} 様には、当サロンで最高のリラックスタイムと<br>
                    美しさを追求する特別な時間をお過ごしいただけるよう、<br>
                    スタッフ一同、心を込めてサービスを提供いたします。
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <div class="footer-message">
                {{customerName}} 様のご来店を、<br>
                スタッフ一同心よりお待ちしております。
            </div>
            
            <div class="salon-signature">
                {{salonName}} スタッフ一同
            </div>
        </div>
    </div>
</body>
</html>`;

export default welcomeCustomerTemplate;
