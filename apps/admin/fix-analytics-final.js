#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

// Files to fix
const filesToFix = [
  "src/app/analytics/financial/page.tsx",
  "src/app/analytics/insights/page.tsx",
];

filesToFix.forEach((file) => {
  const filePath = path.join(process.cwd(), file);

  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${file}`);
    return;
  }

  let content = fs.readFileSync(filePath, "utf8");

  // Find and replace the broken formatCurrency and related functions
  // Replace the entire section from formatCurrency to the MetricCard component

  const functionsReplacement = `
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0
  }).format(value)
}

const formatPercentage = (value: number) => {
  return \`\${value.toFixed(1)}%\`
}

interface CustomTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark:text-slate-100">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex justify-between gap-4 text-sm">
            <span style={{ color: entry.color }}>{entry.name}:</span>
            <span className="font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

interface MetricCardProps {
  title: string
  value: string
  icon: React.ReactNode
  color: string
  trend?: { value: number; direction: 'up' | 'down' | 'neutral' }
  description?: string
  status?: 'excellent' | 'good' | 'average' | 'poor'
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, color, trend, description, status }) => (
  <Card className={cn(
    status === 'excellent' && "border-green-200 dark:border-green-800",
    status === 'good' && "border-blue-200 dark:border-blue-800",
    status === 'average' && "border-yellow-200 dark:border-yellow-800",
    status === 'poor' && "border-red-200 dark:border-red-800"
  )}>
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-xl", color)}>
          {icon}
        </div>
        <div className="flex items-center gap-2">
          {status && (
            <Badge 
              variant={status === 'excellent' ? 'default' : 
                     status === 'good' ? 'secondary' : 
                     status === 'average' ? 'outline' : 'destructive'}
            >
              {status === 'excellent' && '優秀'}
              {status === 'good' && '良好'}
              {status === 'average' && '普通'}
              {status === 'poor' && '要改善'}
            </Badge>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium",
              trend.direction === 'up' && "text-green-600",
              trend.direction === 'down' && "text-red-600",
              trend.direction === 'neutral' && "text-slate-600"
            )}>
              {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
              {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
              {trend.direction !== 'neutral' && \`\${trend.value >= 0 ? '+' : ''}\${trend.value}%\`}
            </div>
          )}
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</div>
      <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">{title}</div>
      {description && (
        <div className="text-xs text-slate-600 dark:text-slate-400 mt-2">{description}</div>
      )}
    </CardContent>
  </Card>
)`;

  // For insights page, also add InsightCard
  const insightCardReplacement = `
interface InsightCardProps {
  title: string
  description: string
  impact?: number
  confidence?: number
  type: 'opportunity' | 'warning' | 'insight' | 'prediction'
  action?: string
  priority?: 'critical' | 'high' | 'medium' | 'low'
}

const InsightCard: React.FC<InsightCardProps> = ({ title, description, impact, confidence, type, action, priority }) => (
  <Card className={cn(
    "border-l-4",
    type === 'opportunity' && "border-l-green-500 bg-green-50 dark:bg-green-900/20",
    type === 'warning' && "border-l-red-500 bg-red-50 dark:bg-red-900/20",
    type === 'insight' && "border-l-blue-500 bg-blue-50 dark:bg-blue-900/20",
    type === 'prediction' && "border-l-purple-500 bg-purple-50 dark:bg-purple-900/20"
  )}>
    <CardContent className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
            {priority && (
              <Badge variant={
                priority === 'critical' ? 'destructive' :
                priority === 'high' ? 'default' :
                priority === 'medium' ? 'secondary' : 'outline'
              }>
                {priority === 'critical' && '緊急'}
                {priority === 'high' && '高'}
                {priority === 'medium' && '中'}
                {priority === 'low' && '低'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
          {action && (
            <p className="text-sm font-medium text-blue-600 mt-2">{action}</p>
          )}
        </div>
        <div className={cn(
          "p-2 rounded-lg",
          type === 'opportunity' && "bg-green-100 dark:bg-green-900/30 text-green-600",
          type === 'warning' && "bg-red-100 dark:bg-red-900/30 text-red-600",
          type === 'insight' && "bg-blue-100 dark:bg-blue-900/30 text-blue-600",
          type === 'prediction' && "bg-purple-100 dark:bg-purple-900/30 text-purple-600"
        )}>
          {type === 'opportunity' && <Lightbulb className="h-5 w-5" />}
          {type === 'warning' && <AlertTriangle className="h-5 w-5" />}
          {type === 'insight' && <Eye className="h-5 w-5" />}
          {type === 'prediction' && <Brain className="h-5 w-5" />}
        </div>
      </div>
      {(impact !== undefined || confidence !== undefined) && (
        <div className="flex gap-4 mt-4 pt-4 border-t">
          {impact !== undefined && (
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">影響度</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{impact}%</div>
            </div>
          )}
          {confidence !== undefined && (
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">信頼度</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{confidence}%</div>
            </div>
          )}
        </div>
      )}
    </CardContent>
  </Card>
)`;

  // Find where to insert the replacement
  // Look for the line after CHART_COLORS definition
  const chartColorsMatch = content.match(/const CHART_COLORS = \[.*?\]/);
  if (chartColorsMatch) {
    const insertIndex =
      content.indexOf(chartColorsMatch[0]) + chartColorsMatch[0].length;

    // Find the next component or export statement
    const nextComponentIndex = content.indexOf("export default", insertIndex);

    // Replace everything between CHART_COLORS and the export
    const beforeChartColors = content.substring(0, insertIndex);
    const afterExport = content.substring(nextComponentIndex);

    // Rebuild the file
    if (file.includes("insights")) {
      content =
        beforeChartColors +
        functionsReplacement +
        insightCardReplacement +
        "\n\n" +
        afterExport;
    } else {
      content = beforeChartColors + functionsReplacement + "\n\n" + afterExport;
    }
  }

  // Write the fixed content
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`✅ Fixed ${file}`);
});

console.log("\n✨ Analytics files fixed!");
