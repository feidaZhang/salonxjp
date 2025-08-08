'use client'

export default function AdminPortalPage() {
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
        <title>SalonXJP 管理ポータル</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ 
        margin: '0',
        padding: '0',
        fontFamily: 'system-ui, -apple-system, "Segoe UI", "Noto Sans JP", sans-serif',
        backgroundColor: '#f1f5f9',
        color: '#1e293b',
        lineHeight: '1.6'
      }}>
        <div style={{ 
          minHeight: '100vh',
          padding: '20px'
        }}>
          {/* Header */}
          <header style={{
            backgroundColor: 'white',
            padding: '32px',
            borderRadius: '16px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            marginBottom: '32px',
            borderLeft: '6px solid #3b82f6'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
              <h1 style={{ 
                margin: '0', 
                fontSize: '36px', 
                fontWeight: '700',
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginRight: '16px'
              }}>
                🎌 SalonXJP
              </h1>
              <div style={{
                backgroundColor: '#10b981',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                運用中
              </div>
            </div>
            
            <p style={{ 
              margin: '0 0 12px 0', 
              fontSize: '20px',
              color: '#475569',
              fontWeight: '500'
            }}>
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
          </header>

          {/* Main Dashboard */}
          <div style={{
            display: 'grid',
            gap: '24px',
            marginBottom: '32px'
          }}>
            {/* Key Metrics */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '20px'
            }}>
              <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: 'linear-gradient(90deg, #10b981, #06d6a0)'
                }}></div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '28px', marginRight: '12px' }}>💰</div>
                  <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '600' }}>
                    今日の売上
                  </h3>
                </div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#10b981', marginBottom: '8px' }}>
                  ¥{(234750).toLocaleString('ja-JP')}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  <span style={{ color: '#10b981', fontWeight: '600' }}>▲ 18.5%</span> 前日比
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: 'linear-gradient(90deg, #3b82f6, #06b6d4)'
                }}></div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '28px', marginRight: '12px' }}>👥</div>
                  <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '600' }}>
                    本日のお客様
                  </h3>
                </div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#3b82f6', marginBottom: '8px' }}>
                  28名
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  予約: 22名 | ウォークイン: 6名
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: 'linear-gradient(90deg, #8b5cf6, #a855f7)'
                }}></div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '28px', marginRight: '12px' }}>✂️</div>
                  <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '600' }}>
                    稼働スタッフ
                  </h3>
                </div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#8b5cf6', marginBottom: '8px' }}>
                  6/8名
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  勤務中: 5名 | 休憩中: 1名
                </div>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '24px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  height: '4px',
                  background: 'linear-gradient(90deg, #f59e0b, #f97316)'
                }}></div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ fontSize: '28px', marginRight: '12px' }}>📦</div>
                  <h3 style={{ margin: '0', fontSize: '18px', fontWeight: '600' }}>
                    在庫状況
                  </h3>
                </div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#f59e0b', marginBottom: '8px' }}>
                  良好
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>
                  要補充: 4商品 | 在庫切れ: 0商品
                </div>
              </div>
            </div>

            {/* Feature Modules */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '24px'
            }}>
              <div style={{
                backgroundColor: 'white',
                padding: '32px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  fontSize: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#1e293b'
                }}>
                  <span style={{ marginRight: '12px' }}>📊</span>
                  ダッシュボード機能
                </h3>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: '0', 
                  margin: '0',
                  lineHeight: '2'
                }}>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ リアルタイム売上追跡
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ お客様来店状況
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ スタッフ勤務管理
                  </li>
                  <li style={{ padding: '8px 0' }}>
                    ✅ 在庫レベル監視
                  </li>
                </ul>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '32px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  fontSize: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#1e293b'
                }}>
                  <span style={{ marginRight: '12px' }}>👥</span>
                  スタッフ管理
                </h3>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: '0', 
                  margin: '0',
                  lineHeight: '2'
                }}>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ シフト管理システム
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ パフォーマンス追跡
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ 歩合計算
                  </li>
                  <li style={{ padding: '8px 0' }}>
                    ✅ 休憩時間管理
                  </li>
                </ul>
              </div>

              <div style={{
                backgroundColor: 'white',
                padding: '32px',
                borderRadius: '16px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid #e2e8f0'
              }}>
                <h3 style={{ 
                  margin: '0 0 20px 0', 
                  fontSize: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#1e293b'
                }}>
                  <span style={{ marginRight: '12px' }}>📅</span>
                  予約システム
                </h3>
                <ul style={{ 
                  listStyle: 'none', 
                  padding: '0', 
                  margin: '0',
                  lineHeight: '2'
                }}>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ オンライン予約受付
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ ウォークイン管理
                  </li>
                  <li style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                    ✅ 待ち時間最適化
                  </li>
                  <li style={{ padding: '8px 0' }}>
                    ✅ リマインダー通知
                  </li>
                </ul>
              </div>
            </div>

            {/* System Status */}
            <div style={{
              backgroundColor: 'white',
              padding: '32px',
              borderRadius: '16px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0'
            }}>
              <h3 style={{ 
                margin: '0 0 24px 0', 
                fontSize: '24px',
                textAlign: 'center',
                color: '#1e293b'
              }}>
                🎌 システム状態 & 文化的準拠性
              </h3>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px'
              }}>
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f0fdf4',
                  borderRadius: '12px',
                  border: '1px solid #bbf7d0',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>✅</div>
                  <div style={{ fontWeight: '600', color: '#15803d' }}>
                    お客様対応システム
                  </div>
                  <div style={{ fontSize: '14px', color: '#16a34a' }}>
                    完全準拠
                  </div>
                </div>
                
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f0f9ff',
                  borderRadius: '12px',
                  border: '1px solid #bae6fd',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🕒</div>
                  <div style={{ fontWeight: '600', color: '#0c4a6e' }}>
                    日本時間対応
                  </div>
                  <div style={{ fontSize: '14px', color: '#0284c7' }}>
                    JST 同期済み
                  </div>
                </div>
                
                <div style={{
                  padding: '20px',
                  backgroundColor: '#fefce8',
                  borderRadius: '12px',
                  border: '1px solid #fed7aa',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
                  <div style={{ fontWeight: '600', color: '#a16207' }}>
                    マルチテナント
                  </div>
                  <div style={{ fontSize: '14px', color: '#ca8a04' }}>
                    RLS セキュリティ
                  </div>
                </div>
                
                <div style={{
                  padding: '20px',
                  backgroundColor: '#fdf4ff',
                  borderRadius: '12px',
                  border: '1px solid #e9d5ff',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
                  <div style={{ fontWeight: '600', color: '#7c3aed' }}>
                    リアルタイム同期
                  </div>
                  <div style={{ fontSize: '14px', color: '#8b5cf6' }}>
                    Supabase 連携
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            textAlign: 'center',
            marginTop: '32px'
          }}>
            <div style={{ 
              fontSize: '16px', 
              color: '#64748b',
              marginBottom: '12px',
              fontWeight: '600'
            }}>
              SalonXJP - Professional Japanese Salon Management System
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '24px',
              flexWrap: 'wrap',
              fontSize: '14px',
              color: '#94a3b8'
            }}>
              <span>Version 1.0.0</span>
              <span>Environment: Development</span>
              <span>Port: 3000</span>
              <span>Status: 🟢 Operational</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}