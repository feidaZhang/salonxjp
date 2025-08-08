'use client'

/**
 * Global Error Boundary - SalonX Admin Portal
 */

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
          <div className="max-w-md w-full space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                申し訳ございません
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                システムエラーが発生しました
              </p>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">
                {error.message || 'Unknown error occurred'}
              </p>
            </div>
            
            <button
              onClick={() => reset()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              再試行
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}