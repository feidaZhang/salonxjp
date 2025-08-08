export default function MinimalPage() {
  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      padding: '40px', 
      maxWidth: '800px', 
      margin: '0 auto',
      lineHeight: '1.6'
    }}>
      <h1 style={{ color: '#2563eb', fontSize: '2.5em', marginBottom: '20px' }}>
        🎌 SalonX Admin Portal
      </h1>
      
      <div style={{ 
        backgroundColor: '#f0f9ff', 
        border: '1px solid #0ea5e9', 
        borderRadius: '8px', 
        padding: '20px', 
        marginBottom: '30px' 
      }}>
        <h2 style={{ color: '#0c4a6e', margin: '0 0 10px 0' }}>システム状態</h2>
        <p style={{ margin: '0', color: '#075985' }}>
          ✅ サーバー運用中 | Server Operational<br/>
          🕒 {new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })}<br/>
          🌐 ポート 3000 で実行中 | Running on port 3000
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>📊 ダッシュボード</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            売上分析、予約管理、スタッフ状況の総合管理画面
          </p>
        </div>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>👥 スタッフ管理</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            スタッフのスケジュール、パフォーマンス、歩合管理
          </p>
        </div>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>📅 予約システム</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            お客様の予約管理と待ち時間最適化
          </p>
        </div>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>📦 在庫管理</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            商品在庫の追跡と自動発注システム
          </p>
        </div>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>📈 レポート</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            売上分析と顧客インサイトレポート
          </p>
        </div>

        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#1e293b', margin: '0 0 15px 0' }}>⚙️ 設定</h3>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '0' }}>
            システム設定と日本文化対応設定
          </p>
        </div>
      </div>

      <div style={{ 
        marginTop: '40px', 
        padding: '20px', 
        backgroundColor: '#fef3c7', 
        border: '1px solid #f59e0b', 
        borderRadius: '8px' 
      }}>
        <h3 style={{ color: '#92400e', margin: '0 0 10px 0' }}>🚀 デプロイメント情報</h3>
        <ul style={{ color: '#b45309', margin: '0', paddingLeft: '20px' }}>
          <li>Next.js 15.4.5 開発サーバー</li>
          <li>Supabase バックエンド統合</li>
          <li>日本語文化対応完全準拠</li>
          <li>マルチテナント対応（RLS セキュリティ）</li>
          <li>Docker 永続化デプロイメント対応済み</li>
        </ul>
      </div>

      <div style={{ marginTop: '30px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
        <p>SalonXJP - Professional Japanese Salon Management System</p>
        <p>お客様第一主義 | Cultural Compliance First</p>
      </div>
    </div>
  )
}