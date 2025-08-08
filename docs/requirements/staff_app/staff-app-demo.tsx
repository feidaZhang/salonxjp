import React, { useState, useEffect } from 'react';
import { Calendar, Users, TrendingUp, BookOpen, Menu, Bell, Home, Clock, MessageCircle, Award, ChevronRight, Star, Target, Camera, Plus, Check, X, AlertCircle, Sparkles, Settings, LogOut, Shield, Smartphone, Volume2, Eye, EyeOff, ChevronLeft, Send, ArrowUp, Trophy, Zap, Gift, Flame, Heart, BarChart, ArrowUpRight, RefreshCw } from 'lucide-react';

const StaffApp = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  
  // App State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState(3);
  const [dailySales, setDailySales] = useState(45000);
  const [monthlySales, setMonthlySales] = useState(580000);
  const [commission, setCommission] = useState(145000);
  const [showNotification, setShowNotification] = useState(false);
  const [userLevel, setUserLevel] = useState(23);
  const [userXP, setUserXP] = useState(1847);
  const [streak, setStreak] = useState(15);
  const [showXPGain, setShowXPGain] = useState(false);
  
  // Feature States
  const [selectedClient, setSelectedClient] = useState(null);
  const [showCommissionDetail, setShowCommissionDetail] = useState(false);
  const [showShiftSwap, setShowShiftSwap] = useState(false);
  const [selectedSwapRequest, setSelectedSwapRequest] = useState(null);

  // Simulate real-time updates with XP gains
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setDailySales(prev => prev + 8000);
        setMonthlySales(prev => prev + 8000);
        setCommission(prev => prev + 2000);
        setUserXP(prev => prev + 20);
        setShowNotification(true);
        setShowXPGain(true);
        setTimeout(() => {
          setShowNotification(false);
          setShowXPGain(false);
        }, 3000);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const mockClients = [
    { id: 1, name: '山田 花子', lastVisit: '1月15日', service: 'カット＆カラー', total: 125000, vip: true, phone: '090-XXXX-5678', notes: '頭皮が敏感、イルミナカラー希望' },
    { id: 2, name: '佐藤 美咲', lastVisit: '1月10日', service: 'パーマ', total: 98000, vip: true, alert: '2ヶ月未来店', phone: '080-XXXX-1234' },
    { id: 3, name: '田中 恵子', lastVisit: '1月8日', service: 'トリートメント', total: 67000, phone: '070-XXXX-5678' },
  ];

  const mockAppointments = [
    { time: '09:30', client: '山田 花子', service: 'カット＆カラー', duration: '2.5h', price: 18000 },
    { time: '13:30', client: '佐藤 美咲', service: 'パーマ', duration: '2h', price: 15000 },
    { time: '16:30', client: '田中 恵子', service: 'トリートメント', duration: '1h', price: 8000 },
  ];

  const mockBadges = [
    { id: 1, name: '月間売上100万円', icon: '💰', rarity: 'legendary', date: '2025/01' },
    { id: 2, name: '30日連続目標達成', icon: '🔥', rarity: 'epic', date: '2024/12' },
    { id: 3, name: 'VIP顧客10名', icon: '💎', rarity: 'epic', date: '2024/11' },
    { id: 4, name: 'カラーリスト Lv.3', icon: '🎨', rarity: 'rare', date: '2024/10' },
  ];

  // Login Screen
  const LoginScreen = () => (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white p-6 flex flex-col">
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-orange-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
            B
          </div>
          <h1 className="text-2xl font-bold text-gray-800">BeautyHub Staff</h1>
          <p className="text-sm text-gray-600 mt-2">スタッフアプリ</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
          <div>
            <label className="text-sm text-gray-600">メールアドレス</label>
            <input 
              type="email" 
              className="w-full p-3 border rounded-lg mt-1"
              placeholder="staff@salon.jp"
            />
          </div>
          
          <div>
            <label className="text-sm text-gray-600">パスワード</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                className="w-full p-3 border rounded-lg mt-1"
                placeholder="••••••••"
              />
              <button 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-4"
              >
                {showPassword ? <EyeOff className="w-5 h-5 text-gray-400" /> : <Eye className="w-5 h-5 text-gray-400" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="rounded" />
            <span>このデバイスを記憶する</span>
          </label>

          <button 
            onClick={() => setCurrentScreen('agreement')}
            className="w-full bg-orange-600 text-white p-3 rounded-lg font-bold hover:bg-orange-700 transition"
          >
            ログイン
          </button>

          <p className="text-center text-sm text-orange-600">
            パスワードを忘れた方
          </p>
        </div>
      </div>
      
      <div className="text-center text-xs text-gray-500 mt-8">
        初回ログインの方は管理者から<br/>招待メールをご確認ください
      </div>
    </div>
  );

  // Digital Agreement Screen
  const AgreementScreen = () => (
    <div className="min-h-screen bg-white p-6">
      <h2 className="text-xl font-bold mb-4">利用規約・守秘義務契約</h2>
      
      <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto text-sm mb-4">
        <h3 className="font-bold mb-2">第1条（守秘義務）</h3>
        <p className="mb-3">スタッフは、業務上知り得た顧客情報、営業情報、技術情報等の一切の情報を第三者に漏洩してはならない。</p>
        
        <h3 className="font-bold mb-2">第2条（顧客情報の取扱い）</h3>
        <p className="mb-3">顧客情報はサロンに帰属し、スタッフ個人での利用、複製、持ち出しを禁止する。</p>
        
        <h3 className="font-bold mb-2">第3条（競業避止）</h3>
        <p className="mb-3">在職中および退職後1年間、サロンの顧客に対して直接的な勧誘行為を行わない。</p>
      </div>

      <div className="space-y-3">
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" />
          <span className="text-sm">上記の利用規約および守秘義務契約の内容を理解し、同意します</span>
        </label>

        <div className="bg-gray-100 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-2">デジタル署名</p>
          <div className="bg-white border-2 border-dashed border-gray-300 rounded h-32 flex items-center justify-center">
            <p className="text-gray-400 text-sm">ここをタップして署名</p>
          </div>
        </div>

        <button 
          onClick={() => {
            setIsAuthenticated(true);
            setCurrentScreen('app');
          }}
          className="w-full bg-orange-600 text-white p-3 rounded-lg font-bold"
        >
          同意して開始
        </button>
      </div>
    </div>
  );

  // Settings Screen
  const SettingsScreen = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-4">アカウント設定</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-xl">👤</span>
              </div>
              <div>
                <p className="font-bold">田中 太郎</p>
                <p className="text-xs text-gray-600">Senior Stylist (Lv.23)</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-4">通知設定</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="text-sm">売上更新</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-gray-600" />
              <span className="text-sm">目標達成</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-gray-600" />
              <span className="text-sm">サウンド</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-4">セキュリティ</h3>
        <div className="space-y-3">
          <button className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-600" />
              <span className="text-sm">パスワード変更</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
          
          <button className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-gray-600" />
              <span className="text-sm">登録デバイス管理</span>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      <button 
        onClick={() => {
          setIsAuthenticated(false);
          setCurrentScreen('login');
        }}
        className="flex items-center justify-center gap-2 w-full bg-red-50 text-red-600 p-3 rounded-lg"
      >
        <LogOut className="w-5 h-5" />
        <span>ログアウト</span>
      </button>
    </div>
  );

  // Enhanced Dashboard with Gamification
  const Dashboard = () => (
    <div className="space-y-4">
      {/* XP Gain Animation */}
      {showXPGain && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white px-4 py-2 rounded-full animate-bounce z-50">
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            +20 XP 獲得！
          </span>
        </div>
      )}

      {/* Welcome Header with Streak */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 rounded-lg">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              こんにちは、田中さん！
            </h2>
            <p className="text-sm opacity-90">2025年1月17日（金）</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1">
              <Flame className="w-5 h-5" />
              <span className="text-xl font-bold">{streak}</span>
            </div>
            <p className="text-xs opacity-90">日連続</p>
          </div>
        </div>
      </div>

      {/* Level Progress Card */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm">Level {userLevel} - Senior Stylist</span>
          <span className="text-xs">{userXP}/2000 XP</span>
        </div>
        <div className="w-full bg-purple-300 rounded-full h-3 mb-2">
          <div 
            className="bg-white h-3 rounded-full transition-all duration-500"
            style={{width: `${(userXP/2000)*100}%`}}
          />
        </div>
        <p className="text-xs">次のレベルまであと{2000-userXP}XP</p>
      </div>

      {/* Daily Performance with Animation */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="font-bold text-gray-800 mb-3">本日の実績</h3>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>売上</span>
              <span className="font-bold">¥{dailySales.toLocaleString()} / ¥60,000</span>
            </div>
            <div className="relative">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-orange-500 h-3 rounded-full transition-all duration-500"
                  style={{width: `${Math.min((dailySales/60000)*100, 100)}%`}}
                />
              </div>
              {dailySales >= 60000 && (
                <div className="absolute -top-1 -right-1">
                  <Trophy className="w-6 h-6 text-yellow-500 animate-pulse" />
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-sm">来客</span>
            <span className="text-sm font-bold">6名 / 8名</span>
          </div>
          <div className="bg-orange-50 p-2 rounded text-sm">
            <span className="text-orange-700">次の予約: 14:30 山田様（カット＆カラー）</span>
          </div>
        </div>
      </div>

      {/* Monthly Performance */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-gray-800">今月の実績</h3>
          <button 
            onClick={() => setShowCommissionDetail(true)}
            className="text-orange-600 text-sm flex items-center gap-1"
          >
            詳細
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>売上</span>
              <span className="font-bold">¥{monthlySales.toLocaleString()} / ¥800,000</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{width: `${(monthlySales/800000)*100}%`}}
              />
            </div>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <div className="flex justify-between items-center">
              <span className="text-sm text-green-800">予想歩合</span>
              <span className="text-xl font-bold text-green-800">¥{commission.toLocaleString()}</span>
            </div>
            <p className="text-xs text-green-700 mt-1">(25% + ボーナス ¥5,000)</p>
          </div>
        </div>
      </div>

      {/* Achievement Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg shadow-md p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
              <Star className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-xs text-gray-600">今週の成果</span>
          </div>
          <p className="text-lg font-bold">新規3名</p>
          <p className="text-xs text-green-600">目標達成！</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-xs text-gray-600">顧客満足度</span>
          </div>
          <p className="text-lg font-bold">4.9/5.0</p>
          <p className="text-xs text-gray-600">レビュー15件</p>
        </div>
      </div>

      {/* Daily Challenge */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
        <h4 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
          <Gift className="w-5 h-5" />
          本日のチャレンジ
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">トリートメント提案 3回</span>
            <span className="text-sm font-bold text-blue-600">1/3</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full" style={{width: '33%'}} />
          </div>
          <p className="text-xs text-blue-700">達成で+50XPボーナス！</p>
        </div>
      </div>
    </div>
  );

  // Commission Detail Screen
  const CommissionDetail = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">歩合詳細</h3>
          <button 
            onClick={() => setShowCommissionDetail(false)}
            className="text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-green-50 p-4 rounded-lg mb-4">
          <p className="text-sm text-gray-600">今月の予想歩合</p>
          <p className="text-2xl font-bold text-green-800">¥{commission.toLocaleString()}</p>
          <p className="text-xs text-gray-600 mt-1">支払予定日: 1月25日</p>
        </div>

        <div className="space-y-3">
          <div className="border-b pb-3">
            <h4 className="font-bold text-sm mb-2">技術売上</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>カット</span>
                <span>¥120,000 × 25% = ¥30,000</span>
              </div>
              <div className="flex justify-between">
                <span>カラー</span>
                <span>¥180,000 × 25% = ¥45,000</span>
              </div>
              <div className="flex justify-between">
                <span>パーマ</span>
                <span>¥80,000 × 25% = ¥20,000</span>
              </div>
              <div className="flex justify-between">
                <span>トリートメント</span>
                <span>¥60,000 × 25% = ¥15,000</span>
              </div>
            </div>
          </div>

          <div className="border-b pb-3">
            <h4 className="font-bold text-sm mb-2">店販売上</h4>
            <div className="flex justify-between text-sm">
              <span>商品販売</span>
              <span>¥140,000 × 10% = ¥14,000</span>
            </div>
          </div>

          <div className="border-b pb-3">
            <h4 className="font-bold text-sm mb-2">ボーナス</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>指名率90%+</span>
                <span className="text-green-600">¥5,000</span>
              </div>
              <div className="flex justify-between">
                <span>月間MVP</span>
                <span className="text-gray-400">未確定</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded">
            <div className="flex justify-between text-sm">
              <span>小計</span>
              <span className="font-bold">¥129,000</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>源泉徴収</span>
              <span>-¥12,900</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t mt-2">
              <span className="font-bold">手取予想</span>
              <span className="font-bold text-green-600">¥116,100</span>
            </div>
          </div>
        </div>

        {/* Commission Simulator */}
        <div className="bg-blue-50 rounded-lg p-4 mt-4">
          <h4 className="font-bold text-blue-800 mb-2">シミュレーター</h4>
          <p className="text-sm mb-2">もし今月¥1,000,000売上げたら...</p>
          <div className="bg-white rounded p-3">
            <div className="flex justify-between text-sm mb-1">
              <span>基本歩合 (28%)</span>
              <span className="font-bold">¥280,000</span>
            </div>
            <div className="flex justify-between text-sm mb-1">
              <span>達成ボーナス</span>
              <span className="font-bold">¥15,000</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t">
              <span className="font-bold">合計</span>
              <span className="font-bold text-blue-600">¥295,000</span>
            </div>
          </div>
          <p className="text-xs text-blue-700 mt-2">目標まであと ¥{(1000000 - monthlySales).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );

  // Enhanced Schedule with Shift Swap Flow
  const Schedule = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-gray-800">本日のスケジュール</h3>
          <button className="text-orange-600 text-sm">週表示</button>
        </div>
        
        <div className="space-y-2">
          {mockAppointments.map((apt, index) => (
            <div key={index} className="border-l-4 border-orange-500 pl-3 py-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-sm">{apt.time} - {apt.client}様</p>
                  <p className="text-xs text-gray-600">{apt.service} ({apt.duration})</p>
                </div>
                <p className="text-sm font-bold">¥{apt.price.toLocaleString()}</p>
              </div>
            </div>
          ))}
          
          <div className="border-l-4 border-gray-300 pl-3 py-2">
            <p className="font-bold text-sm">12:00 - 13:00</p>
            <p className="text-xs text-gray-600">🍱 休憩</p>
          </div>
          
          <div className="border-l-4 border-green-500 pl-3 py-2">
            <p className="font-bold text-sm">15:30 - 16:30</p>
            <p className="text-xs text-green-600">⚡ 空き時間</p>
            <button className="text-xs text-green-600 underline">予約を入れる</button>
          </div>
        </div>
        
        <div className="mt-4 pt-3 border-t text-sm text-gray-600">
          <div className="flex justify-between">
            <span>本日の予定</span>
            <span className="font-bold">4名</span>
          </div>
          <div className="flex justify-between">
            <span>予想売上</span>
            <span className="font-bold">¥41,000</span>
          </div>
        </div>
      </div>

      {/* Shift Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => setShowShiftSwap(true)}
          className="bg-blue-50 p-3 rounded-lg flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-bold text-blue-600">シフト交換</span>
        </button>
        <button className="bg-purple-50 p-3 rounded-lg flex items-center justify-center gap-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          <span className="text-sm font-bold text-purple-600">休暇申請</span>
        </button>
      </div>

      {/* Shift Swap Request */}
      {!showShiftSwap && (
        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="bg-orange-200 rounded-full p-2">
              <Clock className="w-4 h-4 text-orange-700" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">シフト交換リクエスト</p>
              <p className="text-xs text-gray-600 mt-1">鈴木さんから1/25(土)の交換依頼</p>
              <div className="flex gap-2 mt-2">
                <button 
                  onClick={() => setSelectedSwapRequest({
                    from: '鈴木さん',
                    date: '1/25(土)',
                    shift: '09:00-18:00',
                    reason: '家族の用事のため'
                  })}
                  className="bg-orange-600 text-white px-3 py-1 rounded text-xs"
                >
                  詳細確認
                </button>
                <button className="bg-gray-200 px-3 py-1 rounded text-xs">後で</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Shift Swap Detail
  const ShiftSwapScreen = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">シフト交換</h3>
          <button onClick={() => setShowShiftSwap(false)}>
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 mb-4">
          <p className="text-sm font-bold text-blue-800 mb-2">交換したいシフトを選択</p>
          <select className="w-full p-2 border rounded">
            <option>1/25(土) 09:00-18:00</option>
            <option>1/26(日) 10:00-19:00</option>
            <option>1/28(火) 11:00-20:00</option>
          </select>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-sm">交換可能なスタッフ</h4>
          
          <div className="border rounded-lg p-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">鈴木さん ✓</p>
                <p className="text-xs text-gray-600">1/25 休み予定</p>
                <p className="text-xs text-green-600">スキル: カット、カラー、パーマ</p>
              </div>
              <button className="bg-orange-600 text-white px-3 py-1 rounded text-xs">
                リクエスト
              </button>
            </div>
          </div>

          <div className="border rounded-lg p-3">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">山田さん ✓</p>
                <p className="text-xs text-gray-600">1/25 13:00-21:00</p>
                <p className="text-xs text-green-600">スキル: カット、カラー</p>
              </div>
              <button className="bg-orange-600 text-white px-3 py-1 rounded text-xs">
                リクエスト
              </button>
            </div>
          </div>

          <div className="border rounded-lg p-3 opacity-50">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">高橋さん ✗</p>
                <p className="text-xs text-gray-600">1/25 09:00-18:00</p>
                <p className="text-xs text-red-600">スキル不一致（パーマ不可）</p>
              </div>
              <button className="bg-gray-200 text-gray-400 px-3 py-1 rounded text-xs" disabled>
                不可
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-600">
          <p>自動マッチング条件:</p>
          <p>✓ 必要スキル保有 ✓ 労働時間規定内 ✓ 予約対応可能</p>
        </div>
      </div>
    </div>
  );

  // Enhanced Clients with Detail View
  const Clients = () => (
    <div className="space-y-4">
      {selectedClient ? (
        <ClientDetail client={selectedClient} onBack={() => setSelectedClient(null)} />
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-gray-600" />
              <h3 className="font-bold text-gray-800">担当顧客 (145名)</h3>
            </div>
            
            <input 
              type="search" 
              placeholder="🔍 検索: 名前, カナ, 電話番号"
              className="w-full p-2 border rounded-lg mb-3 text-sm"
            />
            
            <div className="space-y-2">
              {mockClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className="w-full border rounded-lg p-3 hover:bg-gray-50 text-left"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {client.vip && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                        <span className="font-bold text-sm">{client.name} 様</span>
                      </div>
                      <p className="text-xs text-gray-600">最終来店: {client.lastVisit}</p>
                      <p className="text-xs text-gray-600">{client.service}</p>
                      {client.alert && (
                        <p className="text-xs text-orange-600 mt-1">⚠️ {client.alert}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600">累計</p>
                      <p className="font-bold text-sm">¥{client.total.toLocaleString()}</p>
                      <ChevronRight className="w-4 h-4 text-gray-400 mt-2" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <button className="w-full mt-3 text-center text-sm text-orange-600">
              もっと見る...
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <h4 className="font-bold text-sm mb-2">クイックアクション</h4>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-gray-100 p-2 rounded text-xs">予約確認</button>
              <button className="bg-gray-100 p-2 rounded text-xs">お礼メッセージ</button>
              <button className="bg-gray-100 p-2 rounded text-xs">次回提案</button>
              <button className="bg-gray-100 p-2 rounded text-xs">誕生日祝い</button>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Client Detail View
  const ClientDetail = ({ client, onBack }) => (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={onBack}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h3 className="font-bold text-gray-800">顧客詳細</h3>
        </div>

        <div className="text-center mb-4">
          <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-2 flex items-center justify-center">
            <span className="text-2xl">👤</span>
          </div>
          <h4 className="font-bold text-lg">{client.name} 様</h4>
          {client.vip && (
            <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
              <Star className="w-3 h-3 fill-current" />
              VIP顧客
            </span>
          )}
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-gray-400" />
            <span>{client.phone}</span>
            <button className="text-orange-600 text-xs">LINE</button>
          </div>
          
          <div className="border-t pt-3">
            <p className="text-gray-600 text-xs mb-1">来店情報</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-xs text-gray-600">初回来店</p>
                <p className="font-bold">2023年4月</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">来店回数</p>
                <p className="font-bold">24回</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">累計売上</p>
                <p className="font-bold">¥{client.total.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">平均単価</p>
                <p className="font-bold">¥16,041</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-3">
            <p className="text-gray-600 text-xs mb-2">お客様メモ</p>
            <div className="bg-yellow-50 p-3 rounded">
              <p className="text-sm">{client.notes || '頭皮が敏感、イルミナカラー希望'}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button className="flex-1 bg-orange-600 text-white p-2 rounded text-sm font-bold">
            カルテを見る
          </button>
          <button className="flex-1 bg-gray-200 p-2 rounded text-sm font-bold">
            メッセージ
          </button>
        </div>
      </div>
    </div>
  );

  // Enhanced Learning with Badges
  const Learning = () => (
    <div className="space-y-4">
      {/* Skill Progress */}
      <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-4">
        <h3 className="font-bold mb-2">スキル開発センター</h3>
        <div className="space-y-2">
          <div>
            <p className="text-sm">総訓練時間: {userXP}時間</p>
            <p className="text-sm">レベル: Senior Stylist (Lv.{userLevel})</p>
          </div>
          <div className="w-full bg-purple-300 rounded-full h-2">
            <div className="bg-white h-2 rounded-full transition-all duration-500" style={{width: `${(userXP/2000)*100}%`}} />
          </div>
          <p className="text-xs">次レベルまで{2000-userXP}時間</p>
        </div>
      </div>

      {/* Badges Collection */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h4 className="font-bold text-gray-800 mb-3">獲得バッジ</h4>
        <div className="grid grid-cols-3 gap-3">
          {mockBadges.map(badge => (
            <div key={badge.id} className="text-center">
              <div className={`w-16 h-16 rounded-full mx-auto mb-1 flex items-center justify-center text-2xl
                ${badge.rarity === 'legendary' ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 animate-pulse' : ''}
                ${badge.rarity === 'epic' ? 'bg-gradient-to-br from-purple-400 to-purple-600' : ''}
                ${badge.rarity === 'rare' ? 'bg-gradient-to-br from-blue-400 to-blue-600' : ''}
              `}>
                {badge.icon}
              </div>
              <p className="text-xs font-bold">{badge.name}</p>
              <p className="text-xs text-gray-500">{badge.date}</p>
            </div>
          ))}
        </div>
        <button className="w-full mt-3 text-center text-sm text-orange-600">
          全バッジを見る (23個)
        </button>
      </div>

      {/* Recent Achievements */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h4 className="font-bold text-gray-800 mb-3">最近の成果</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3 p-2 bg-yellow-50 rounded">
            <Award className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="font-bold text-sm">月間売上100万円達成！</p>
              <p className="text-xs text-gray-600">2025年1月</p>
              <p className="text-xs text-green-600">+100 XP</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-2 bg-blue-50 rounded">
            <Target className="w-8 h-8 text-blue-600" />
            <div>
              <p className="font-bold text-sm">カラーリスト認定 Lv.2</p>
              <p className="text-xs text-gray-600">2025年1月10日取得</p>
              <p className="text-xs text-green-600">+50 XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Progress */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <h4 className="font-bold text-gray-800 mb-3">スキル別訓練時間</h4>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>カット技術</span>
              <span className="text-xs">520h</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-orange-500 h-2 rounded-full" style={{width: '80%'}} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>カラー技術</span>
              <span className="text-xs">380h</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-500 h-2 rounded-full" style={{width: '65%'}} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>接客スキル</span>
              <span className="text-xs">427h</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{width: '70%'}} />
            </div>
          </div>
        </div>
      </div>

      {/* Add Training Log */}
      <button className="w-full bg-orange-600 text-white p-3 rounded-lg font-bold flex items-center justify-center gap-2">
        <Plus className="w-5 h-5" />
        訓練記録を追加
      </button>
    </div>
  );

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return showCommissionDetail ? <CommissionDetail /> : <Dashboard />;
      case 'schedule': return showShiftSwap ? <ShiftSwapScreen /> : <Schedule />;
      case 'clients': return <Clients />;
      case 'learning': return <Learning />;
      case 'settings': return <SettingsScreen />;
      default: return <Dashboard />;
    }
  };

  // Main App Render
  if (!isAuthenticated) {
    return currentScreen === 'agreement' ? <AgreementScreen /> : <LoginScreen />;
  }

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded flex items-center justify-center text-white font-bold">
            B
          </div>
          <span className="font-bold text-gray-800">BeautyHub Staff</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="w-6 h-6 text-gray-600" />
            {notifications > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {notifications}
              </span>
            )}
          </div>
          <button onClick={() => setActiveTab('settings')}>
            <Settings className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Real-time Notification */}
      {showNotification && (
        <div className="bg-green-500 text-white p-3 text-sm animate-pulse">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>新しい予約が入りました！売上が更新されました。</span>
          </div>
        </div>
      )}

      {/* Swap Request Detail Modal */}
      {selectedSwapRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-4 max-w-sm w-full">
            <h3 className="font-bold mb-3">シフト交換詳細</h3>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-600">依頼者:</span> {selectedSwapRequest.from}</p>
              <p><span className="text-gray-600">日付:</span> {selectedSwapRequest.date}</p>
              <p><span className="text-gray-600">時間:</span> {selectedSwapRequest.shift}</p>
              <p><span className="text-gray-600">理由:</span> {selectedSwapRequest.reason}</p>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-orange-600 text-white p-2 rounded">承認</button>
              <button className="flex-1 bg-gray-200 p-2 rounded">拒否</button>
              <button 
                onClick={() => setSelectedSwapRequest(null)}
                className="flex-1 bg-gray-100 p-2 rounded"
              >
                閉じる
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <main className="flex-1 p-4 overflow-y-auto">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t">
        <div className="flex justify-around py-2">
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setShowCommissionDetail(false);
              setShowShiftSwap(false);
            }}
            className={`flex flex-col items-center p-2 ${
              activeTab === 'dashboard' ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs mt-1">ホーム</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('schedule');
              setShowCommissionDetail(false);
            }}
            className={`flex flex-col items-center p-2 ${
              activeTab === 'schedule' ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs mt-1">予定</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('clients');
              setShowCommissionDetail(false);
              setShowShiftSwap(false);
            }}
            className={`flex flex-col items-center p-2 ${
              activeTab === 'clients' ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            <Users className="w-6 h-6" />
            <span className="text-xs mt-1">顧客</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('learning');
              setShowCommissionDetail(false);
              setShowShiftSwap(false);
            }}
            className={`flex flex-col items-center p-2 ${
              activeTab === 'learning' ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            <BookOpen className="w-6 h-6" />
            <span className="text-xs mt-1">学習</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default StaffApp;