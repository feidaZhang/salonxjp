import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SalonXJP Portal - 日本サロン管理システム',
  description: 'Professional Japanese Salon Management System',
}

export default function SalonPortalPage() {
  const currentTime = new Date().toLocaleString('ja-JP', { 
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: 'long', 
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>SalonXJP 管理ポータル</title>
        <style dangerouslySetInnerHTML={{
          __html: `
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { 
              font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans JP", sans-serif;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: #1a202c;
              line-height: 1.6;
            }
            .container {
              min-height: 100vh;
              padding: 20px;
              display: flex;
              flex-direction: column;
            }
            .card {
              background: white;
              border-radius: 16px;
              box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
              padding: 32px;
              margin-bottom: 24px;
              border-left: 6px solid #4f46e5;
            }
            .grid {
              display: grid;
              gap: 20px;
            }
            .grid-cols-2 {
              grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            }
            .grid-cols-3 {
              grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            }
            .metric-card {
              background: white;
              border-radius: 12px;
              padding: 24px;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              position: relative;
              overflow: hidden;
            }
            .metric-bar {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              height: 4px;
            }
            .metric-green { background: linear-gradient(90deg, #10b981, #06d6a0); }
            .metric-blue { background: linear-gradient(90deg, #3b82f6, #06b6d4); }
            .metric-purple { background: linear-gradient(90deg, #8b5cf6, #a855f7); }
            .metric-orange { background: linear-gradient(90deg, #f59e0b, #f97316); }
            .title {
              font-size: 36px;
              font-weight: 700;
              background: linear-gradient(135deg, #4f46e5, #7c3aed);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              margin-bottom: 8px;
            }
            .subtitle {
              font-size: 20px;
              color: #64748b;
              font-weight: 500;
              margin-bottom: 20px;
            }
            .status-badge {
              background: #10b981;
              color: white;
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
              display: inline-block;
              margin-left: 16px;
            }
            .metric-value {
              font-size: 36px;
              font-weight: 700;
              margin: 16px 0 8px 0;
            }
            .metric-label {
              color: #374151;
              font-size: 18px;
              font-weight: 600;
              display: flex;
              align-items: center;
              margin-bottom: 16px;
            }
            .metric-icon {
              font-size: 28px;
              margin-right: 12px;
            }
            .metric-change {
              font-size: 14px;
              color: #6b7280;
            }
            .feature-list {
              list-style: none;
              line-height: 2;
            }
            .feature-list li {
              padding: 8px 0;
              border-bottom: 1px solid #f1f5f9;
            }
            .feature-list li:last-child {
              border-bottom: none;
            }
            .system-status {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
              gap: 16px;
              margin-top: 24px;
            }
            .status-item {
              padding: 20px;
              border-radius: 12px;
              text-align: center;
              border: 1px solid;
            }
            .status-green {
              background: #f0fdf4;
              border-color: #bbf7d0;
              color: #15803d;
            }
            .status-blue {
              background: #f0f9ff;
              border-color: #bae6fd;
              color: #0c4a6e;
            }
            .status-yellow {
              background: #fefce8;
              border-color: #fed7aa;
              color: #a16207;
            }
            .status-purple {
              background: #fdf4ff;
              border-color: #e9d5ff;
              color: #7c3aed;
            }
            .footer {
              margin-top: auto;
              padding: 20px;
              text-align: center;
              color: rgba(255, 255, 255, 0.8);
              font-size: 14px;
            }
            .btn {
              background: #4f46e5;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 600;
              cursor: pointer;
              display: inline-flex;
              align-items: center;
              gap: 8px;
              transition: background-color 0.2s;
              text-decoration: none;
            }
            .btn:hover {
              background: #4338ca;
            }
          `
        }} />
      </head>
      <body>
        <div className="container">
          {/* Header */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <h1 className="title">🎌 SalonXJP</h1>
              <span className="status-badge">運用中</span>
            </div>
            
            <p className="subtitle">
              プロフェッショナル日本サロン管理システム
            </p>
            
            <div style={{ 
              fontSize: '14px', 
              color: '#64748b',
              display: 'flex',
              gap: '24px',
              flexWrap: 'wrap'
            }}>
              <span>📅 {currentTime}</span>
              <span>🌐 localhost:3000</span>
              <span>🔒 セキュア接続</span>
              <span>⚡ リアルタイム同期</span>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2">
            <div className="metric-card">
              <div className="metric-bar metric-green"></div>
              <div className="metric-label">
                <span className="metric-icon">💰</span>
                今日の売上
              </div>
              <div className="metric-value" style={{ color: '#10b981' }}>
                ¥{(234750).toLocaleString('ja-JP')}
              </div>
              <div className="metric-change">
                <span style={{ color: '#10b981', fontWeight: '600' }}>▲ 18.5%</span> 前日比
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-bar metric-blue"></div>
              <div className="metric-label">
                <span className="metric-icon">👥</span>
                本日のお客様
              </div>
              <div className="metric-value" style={{ color: '#3b82f6' }}>
                28名
              </div>
              <div className="metric-change">
                予約: 22名 | ウォークイン: 6名
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-bar metric-purple"></div>
              <div className="metric-label">
                <span className="metric-icon">✂️</span>
                稼働スタッフ
              </div>
              <div className="metric-value" style={{ color: '#8b5cf6' }}>
                6/8名
              </div>
              <div className="metric-change">
                勤務中: 5名 | 休憩中: 1名
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-bar metric-orange"></div>
              <div className="metric-label">
                <span className="metric-icon">📦</span>
                在庫状況
              </div>
              <div className="metric-value" style={{ color: '#f59e0b' }}>
                良好
              </div>
              <div className="metric-change">
                要補充: 4商品 | 在庫切れ: 0商品
              </div>
            </div>
          </div>

          {/* Feature Modules */}
          <div className="grid grid-cols-3">
            <div className="card">
              <h3 style={{ 
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                color: '#1e293b',
                marginBottom: '20px'
              }}>
                <span style={{ marginRight: '12px' }}>📊</span>
                ダッシュボード機能
              </h3>
              <ul className="feature-list">
                <li>✅ リアルタイム売上追跡</li>
                <li>✅ お客様来店状況</li>
                <li>✅ スタッフ勤務管理</li>
                <li>✅ 在庫レベル監視</li>
              </ul>
              <div style={{ marginTop: '20px' }}>
                <a href="/api/status" className="btn">
                  📊 システム状態確認
                </a>
              </div>
            </div>

            <div className="card">
              <h3 style={{ 
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                color: '#1e293b',
                marginBottom: '20px'
              }}>
                <span style={{ marginRight: '12px' }}>👥</span>
                スタッフ管理
              </h3>
              <ul className="feature-list">
                <li>✅ シフト管理システム</li>
                <li>✅ パフォーマンス追跡</li>
                <li>✅ 歩合計算</li>
                <li>✅ 休憩時間管理</li>
              </ul>
            </div>

            <div className="card">
              <h3 style={{ 
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                color: '#1e293b',
                marginBottom: '20px'
              }}>
                <span style={{ marginRight: '12px' }}>📅</span>
                予約システム
              </h3>
              <ul className="feature-list">
                <li>✅ オンライン予約受付</li>
                <li>✅ ウォークイン管理</li>
                <li>✅ 待ち時間最適化</li>
                <li>✅ リマインダー通知</li>
              </ul>
            </div>
          </div>

          {/* System Status */}
          <div className="card">
            <h3 style={{ 
              fontSize: '24px',
              textAlign: 'center',
              color: '#1e293b',
              marginBottom: '24px'
            }}>
              🎌 システム状態 & 文化的準拠性
            </h3>
            
            <div className="system-status">
              <div className="status-item status-green">
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
                <div style={{ fontWeight: '600' }}>お客様対応システム</div>
                <div style={{ fontSize: '14px' }}>完全準拠</div>
              </div>
              
              <div className="status-item status-blue">
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🕒</div>
                <div style={{ fontWeight: '600' }}>日本時間対応</div>
                <div style={{ fontSize: '14px' }}>JST 同期済み</div>
              </div>
              
              <div className="status-item status-yellow">
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
                <div style={{ fontWeight: '600' }}>マルチテナント</div>
                <div style={{ fontSize: '14px' }}>RLS セキュリティ</div>
              </div>
              
              <div className="status-item status-purple">
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
                <div style={{ fontWeight: '600' }}>リアルタイム同期</div>
                <div style={{ fontSize: '14px' }}>Supabase 連携</div>
              </div>
            </div>
          </div>

          <div className="footer">
            <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
              SalonXJP - Professional Japanese Salon Management System
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <span>Version 1.0.0</span>
              <span>Environment: Development</span>
              <span>Port: 3000</span>
              <span>Status: 🟢 Operational</span>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}