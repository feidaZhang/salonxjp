'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/supabase/auth';
import { JAPANESE_TERMS } from '@salonx/japanese-compliance';
import { formatJapaneseDateTime } from "@/lib/utils";
import { Loader2, LogIn, UserPlus } from 'lucide-react';
export default function SalonAdminHome() {
  const router = useRouter();
  const { isAuthenticated:  _isAuthenticated, _isLoading:  _isLoading} = useAuth();
  const currentDateTime = new Date();
  
  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading state during auth check
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600 dark:text-slate-400">
            {JAPANESE_TERMS.ui.loading}
          </p>
        </div>
      </div>
    );
  }

  // Redirect authenticated users (shouldn't reach here, but safety check)
  if (isAuthenticated) {
    return null;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-4">
            SalonX 管理ポータル
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-2">
            日本のサロン管理システム
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-500">
            {formatJapaneseDateTime(currentDateTime)}
          </p>
        </header>

        {/* Welcome Card */}
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg 
                className="w-8 h-8 text-blue-600 dark:text-blue-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m4 0v-5a1 1 0 011-1h4a1 1 0 011 1v5m-4-5h4"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
              サロン管理システムへようこそ
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {JAPANESE_TERMS.customer}、予約、スタッフ、売上を一括管理
            </p>
            
            {/* Authentication Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  <LogIn className="mr-2 h-4 w-4" />
                  ログイン
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  <UserPlus className="mr-2 h-4 w-4" />
                  新規登録
                </Button>
              </Link>
            </div>
            
            {/* Feature List */}
            <div className="grid md:grid-cols-2 gap-4 text-left">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-slate-100">
                    {JAPANESE_TERMS.customer}管理
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    お客様情報、履歴、写真の総合管理
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-3 h-3 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-slate-100">
                    予約システム
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    リアルタイム予約管理とスケジュール
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-3 h-3 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-slate-100">
                    売上・レポート  
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    売上分析と詳細なレポート機能
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-3 h-3 text-orange-600 dark:text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-slate-900 dark:text-slate-100">
                    在庫管理
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    商品在庫と自動発注システム
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="max-w-md mx-auto bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 text-center">
          <div className="text-green-600 dark:text-green-400 mb-2">
            <svg className="w-8 h-8 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">
            システム正常稼働中
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            全機能が利用可能です
          </p>
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 text-sm text-slate-500 dark:text-slate-400">
          <p>SalonX v1.0.0 - Japanese Salon Management System</p>
          <p className="mt-1">
            Performance Target: Page Load &lt; 2s | API Response &lt; 200ms
          </p>
        </footer>
      </div>
    </div>
  );
}
