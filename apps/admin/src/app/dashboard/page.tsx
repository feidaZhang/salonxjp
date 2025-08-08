export default function DashboardPage() {
  return (
    <div style={{ 
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '20px',
      maxWidth: '1200px',
      margin: '0 auto',
      lineHeight: '1.6',
      backgroundColor: '#f8fafc',
      minHeight: '100vh'
    }}>
      <header style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '24px',
        borderLeft: '4px solid #3b82f6'
      }}>
        <h1 style={{ 
          margin: '0 0 8px 0', 
          fontSize: '28px', 
          color: '#1e293b',
          fontWeight: '700'
        }}>
          🎌 SalonXJP 管理ダッシュボード
        </h1>
        <p style={{ 
          margin: '0', 
          color: '#64748b', 
          fontSize: '16px' 
        }}>
          プロフェッショナル日本サロン管理システム | Professional Japanese Salon Management
        </p>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '24px', marginRight: '12px' }}>📊</div>
            <h3 style={{ margin: '0', fontSize: '18px', color: '#1e293b', fontWeight: '600' }}>
              今日の売上
            </h3>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#059669', marginBottom: '8px' }}>
            ¥{(158000).toLocaleString('ja-JP')}
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            前日比 +12.5% ↗️
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '24px', marginRight: '12px' }}>👥</div>
            <h3 style={{ margin: '0', fontSize: '18px', color: '#1e293b', fontWeight: '600' }}>
              今日の来客数
            </h3>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6', marginBottom: '8px' }}>
            24名
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            予約済み: 18名 | ウォークイン: 6名
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '24px', marginRight: '12px' }}>⏰</div>
            <h3 style={{ margin: '0', fontSize: '18px', color: '#1e293b', fontWeight: '600' }}>
              稼働スタッフ
            </h3>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#8b5cf6', marginBottom: '8px' }}>
            5/6名
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            勤務中: 4名 | 休憩中: 1名
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '24px', marginRight: '12px' }}>📦</div>
            <h3 style={{ margin: '0', fontSize: '18px', color: '#1e293b', fontWeight: '600' }}>
              在庫状況
            </h3>
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#f59e0b', marginBottom: '8px' }}>
            良好
          </div>
          <div style={{ fontSize: '14px', color: '#6b7280' }}>
            要補充: 3商品
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 300px',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '20px', 
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center'
          }}>
            <span style={{ marginRight: '12px' }}>📅</span>
            今日の予約状況
          </h3>
          
          <div style={{ space: '16px 0' }}>
            {[
              { time: '10:00', client: '田中 花子 様', service: 'カット＆カラー', stylist: '佐藤', status: '完了' },
              { time: '11:30', client: '鈴木 美咲 様', service: 'パーマ', stylist: '田中', status: '進行中' },
              { time: '13:00', client: '山田 由美 様', service: 'カット', stylist: '佐藤', status: '待機中' },
              { time: '14:30', client: '高橋 麻衣 様', service: 'トリートメント', stylist: '鈴木', status: '待機中' },
            ].map((appt, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 16px',
                marginBottom: '8px',
                backgroundColor: '#f8fafc',
                borderRadius: '8px',
                borderLeft: `4px solid ${
                  appt.status === '完了' ? '#10b981' :
                  appt.status === '進行中' ? '#3b82f6' : '#94a3b8'
                }`
              }}>
                <div style={{ fontWeight: '600', color: '#374151', minWidth: '60px' }}>
                  {appt.time}
                </div>
                <div style={{ flex: 1, marginLeft: '16px' }}>
                  <div style={{ fontWeight: '500', color: '#1f2937' }}>{appt.client}</div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>
                    {appt.service} - {appt.stylist}
                  </div>
                </div>
                <div style={{
                  fontSize: '12px',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  backgroundColor: 
                    appt.status === '完了' ? '#d1fae5' :
                    appt.status === '進行中' ? '#dbeafe' : '#f1f5f9',
                  color:
                    appt.status === '完了' ? '#065f46' :
                    appt.status === '進行中' ? '#1e40af' : '#475569'
                }}>
                  {appt.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            margin: '0 0 20px 0', 
            fontSize: '20px', 
            color: '#1e293b',
            display: 'flex',
            alignItems: 'center'
          }}>
            <span style={{ marginRight: '12px' }}>🎯</span>
            クイックアクション
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button style={{
              padding: '12px 16px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span style={{ marginRight: '8px' }}>➕</span>
              新規予約登録
            </button>
            
            <button style={{
              padding: '12px 16px',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span style={{ marginRight: '8px' }}>👤</span>
              お客様管理
            </button>
            
            <button style={{
              padding: '12px 16px',
              backgroundColor: '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span style={{ marginRight: '8px' }}>📊</span>
              売上レポート
            </button>
            
            <button style={{
              padding: '12px 16px',
              backgroundColor: '#f59e0b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center'
            }}>
              <span style={{ marginRight: '8px' }}>⚙️</span>
              システム設定
            </button>
          </div>
        </div>
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        textAlign: 'center',
        borderTop: '4px solid #3b82f6'
      }}>
        <h4 style={{ margin: '0 0 12px 0', color: '#1e293b', fontSize: '18px' }}>
          🎌 文化的準拠性 - Cultural Compliance
        </h4>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-around',
          flexWrap: 'wrap',
          gap: '16px',
          color: '#6b7280',
          fontSize: '14px'
        }}>
          <div>✅ お客様対応システム準拠</div>
          <div>✅ 日本時間対応 (JST)</div>
          <div>✅ マルチテナント対応</div>
          <div>✅ セキュリティ強化 (RLS)</div>
        </div>
      </div>

      <footer style={{
        marginTop: '32px',
        padding: '20px',
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: '14px'
      }}>
        <p style={{ margin: '0' }}>
          SalonXJP Admin Portal - Professional Japanese Salon Management System
        </p>
        <p style={{ margin: '8px 0 0 0' }}>
          Version 1.0.0 | Environment: {process.env.NODE_ENV || 'development'} | 
          Server: localhost:3000
        </p>
      </footer>
    </div>
  )
}