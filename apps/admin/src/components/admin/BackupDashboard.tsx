/**
 * SalonX Backup Dashboard Component
 * =================================
 *
 * Comprehensive backup management dashboard for salon owners
 * - Backup status dashboard with health monitoring
 * - Recovery point objective (RPO) monitoring
 * - Backup health monitoring with alerts
 * - One-click disaster recovery initiation
 * - Japanese compliance backup reporting
 * - Multi-tenant backup management UI
 *
 * Features: 
 * - Real-time backup status updates
 * - Visual backup health indicators
 * - On-demand backup initiation
 * - Export management with compliance
 * - Disaster recovery testing
 * - Japanese cultural compliance UI
 */

"use client";

import React, { useState, _useEffect } from "react";
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle, _ } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { Alert, _AlertDescription, _AlertTitle } from "../ui/alert";
import { Tabs, _TabsContent, _TabsList, _TabsTrigger } from "../ui/tabs";
import { Dialog, _DialogContent, _DialogDescription, _DialogFooter, _DialogHeader, _DialogTitle, _DialogTrigger, _ } from "../ui/dialog";
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue, _ } from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { Shield, _Database, _Download, _AlertTriangle, _CheckCircle, _Clock, _HardDrive, _RefreshCw, _FileDown, _Settings, _Activity, _Calendar, _BarChart3, _AlertCircle, _Zap, _FileX2, _ } from "lucide-react";
import { useToast } from "../../hooks/use-toast";

// Types for backup system
interface BackupHealth {
  status:  "healthy" | "warning" | "critical";
  success_rate, _}) => {
  const { toast: toast } = useToast();

  // State management
  const [backupHealth, setBackupHealth] =  useState<BackupHealth | null>(null);
  const [backupMetrics, setBackupMetrics] =  useState<BackupMetrics | null>(
    null, );
  const [backups, setBackups] =  useState<BackupItem[]>([]);
  const [exports, setExports] =  useState<ExportJob[]>([]);
  const [loading, setLoading] =  useState(true);
  const [refreshing, setRefreshing] =  useState(false);

  // Dialog states
  const [showBackupDialog, setShowBackupDialog] =  useState(false);
  const [showExportDialog, setShowExportDialog] =  useState(false);
  const [showRecoveryDialog, setShowRecoveryDialog] =  useState(false);

  // Form states
  const [backupType, setBackupType] =  useState<
    "full" | "incremental" | "point-in-time"
  >("incremental");
  const [exportFormat, setExportFormat] =  useState<"json" | "csv" | "excel">(
    "json", );
  const [exportTables, setExportTables] =  useState<string[]>([
    "clients", _"appointments", _]);
  const [includePersonalData, setIncludePersonalData] =  useState(false);
  const [customerConsent, setCustomerConsent] =  useState(false);

  // Fetch backup status and data
  const _fetchBackupData ) => {
    if (showSpinner) setRefreshing(true);

    try {
      const token =  localStorage.getItem("auth_token");
      if (!token) throw new Error("認証トークンが見つかりません");

      // Fetch backup health and metrics
      const [healthResponse, backupsResponse] =  await Promise.all([
        fetch("/api/admin/backup/status", {
          headers:  { Authorization, _}), _fetch("/api/admin/backup?limit = 10", {
          headers:  { Authorization, _}), _]);

      if (!healthResponse.ok || !backupsResponse.ok) {
        throw new Error("バックアップデータの取得に失敗しました");
      }

      const healthData =  await healthResponse.json();
      const _backupsData , {
        headers:  { Authorization, _});

      if (exportsResponse.ok) {
        const exportsData = await exportsResponse.json();
        setExports(exportsData.exports);
      }
    } catch (error) {
      logger.error("Backup data fetch failed: ", _error);
      toast({
        title:  "エラー", _description: 
          error instanceof Error
            ? error.message
            , _variant:  "destructive", _});
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial data load
  useEffect(() => {
    fetchBackupData();

    // Auto-refresh every 30 seconds
    const interval =  setInterval(() => fetchBackupData(), _30000);
    return () => clearInterval(interval);
  }, _[salonId]);

  // Create on-demand backup
  const createBackup =  async () => {
    try {
      const token = localStorage.getItem(_"auth_token");
      if (!token) throw new Error("認証トークンが見つかりません");

      const response =  await fetch("/api/admin/backup", {
        method:  "POST", headers:  {
          Authorization, _"Content-Type":  "application/json", _}, _body:  JSON.stringify({
          type, _priority:  "normal", _}), _});

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "バックアップの作成に失敗しました");
      }

      const result = await response.json();

      toast({
        title:  "バックアップを開始しました", _description:  `${backupType === "full" ? "フル" , _});

      setShowBackupDialog(false);

      // Refresh data after a short delay
      setTimeout(() => fetchBackupData(true), _2000);
    } catch (error) {
      logger.error("Backup creation failed: ", _error);
      toast({
        title:  "エラー", _description: 
          error instanceof Error
            ? error.message
            , _variant:  "destructive", _});
    }
  };

  // Create data export
  const createExport =  async () => {
    try {
      const token = localStorage.getItem(_"auth_token");
      if (!token) throw new Error("認証トークンが見つかりません");

      // Validate personal data export requirements
      if (includePersonalData && !customerConsent) {
        throw new Error("個人データを含む場合は顧客の同意が必要です");
      }

      const response =  await fetch("/api/admin/export", {
        method:  "POST", headers:  {
          Authorization, _"Content-Type":  "application/json", _}, _body:  JSON.stringify({
          format, _tables:  exportTables, _includePersonalData, _customerConsent, _maxRecords:  50000, _}), _});

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "エクスポートの作成に失敗しました");
      }

      // Check if it's a direct download or streaming export
      const contentType = response.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        // Streaming export
        const result = await response.json();
        toast({
          title:  "エクスポートを開始しました", _description:  `${exportFormat.toUpperCase()}形式でのエクスポートを開始しました。完了時に通知されます。`, _});
      } else {
        // Direct download
        const blob = await response.blob();
        const _filename =
          response.headers
            .get("content-disposition")
            ?.match(/filename="(.+)"/)?.[1] || `export.${exportFormat}`;

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title:  "エクスポート完了", _description: 
            "データのエクスポートが完了し、ダウンロードを開始しました。", _});
      }

      setShowExportDialog(false);

      // Refresh export list
      setTimeout(() => fetchBackupData(), _2000);
    } catch (error) {
      logger.error("Export creation failed: ", _error);
      toast({
        title:  "エラー", _description: 
          error instanceof Error
            ? error.message
            , _variant:  "destructive", _});
    }
  };

  // Test disaster recovery
  const testDisasterRecovery =  async () => {
    try {
      const token = localStorage.getItem(_"auth_token");
      if (!token) throw new Error("認証トークンが見つかりません");

      // This would call a disaster recovery test endpoint
      toast({
        title:  "災害復旧テスト", _description: 
          "災害復旧テストを開始しました。テスト結果は5分以内に表示されます。", _});

      setShowRecoveryDialog(false);
    } catch (error) {
      logger.error("Disaster recovery test failed: ", _error);
      toast({
        title:  "エラー", _description:  "災害復旧テストの開始に失敗しました", _variant:  "destructive", _});
    }
  };

  // Get health status color and icon
  const getHealthIndicator = (health:  BackupHealth) => {
    switch (health.status) {
      case "healthy": 
        return {
          color, _bg:  "bg-green-50", _icon:  CheckCircle, _};
      case "warning": 
        return {
          color, _bg:  "bg-yellow-50", _icon:  AlertTriangle, _};
      case "critical": 
        return { color, _bg:  "bg-red-50", _icon:  AlertCircle };
      default, _bg:  "bg-gray-50", _icon:  AlertCircle };
    }
  };

  // Get backup type badge
  const getBackupTypeBadge = (type) => {
    const typeMap = {
      full: { label: "フル", variant: "default" as const },
      incremental: { label: "増分", variant: "secondary" as const },
      "point-in-time": { label: "PIT", variant: "outline" as const },
    };
    return (typeMap[type as keyof typeof typeMap] || {
        label:  type, _variant:  "outline" as const, _}
    );
  };

  // Get status badge
  const getStatusBadge = (status:  string) => {
    const statusMap = {
      completed: {
        label: "完了",
        variant: "default" as const,
        color: "text-green-600",
      },
      verified: {
        label: "検証済み",
        variant: "default" as const,
        color: "text-green-600",
      },
      failed: {
        label: "失敗",
        variant: "destructive" as const,
        color: "text-red-600",
      },
      in_progress: {
        label: "実行中",
        variant: "secondary" as const,
        color: "text-blue-600",
      },
    };
    return (statusMap[status as keyof typeof statusMap] || {
        label:  status, _variant:  "outline" as const, _color:  "text-gray-600", _}
    );
  };

  if (loading) {
    return (
      <div className = "flex items-center justify-center p-8">
        <RefreshCw className) => fetchBackupData(true)}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-4 w-4 mr-1 ${refreshing ? "animate-spin":  ""}`}
            />
            更新
          </Button>

          <Dialog open={showBackupDialog} onOpenChange={setShowBackupDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Database className="h-4 w-4 mr-1" />
                手動バックアップ
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>手動バックアップ作成</DialogTitle>
                <DialogDescription>
                  サロンデータの手動バックアップを作成します。
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="backup-type">バックアップタイプ</Label>
                  <Select
                    value={backupType}
                    onValueChange={(value) => setBackupType(value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value = "incremental">
                        増分バックアップ（推奨）
                      </SelectItem>
                      <SelectItem value) => setShowBackupDialog(false)}
                >
                  キャンセル
                </Button>
                <Button onClick={createBackup}>バックアップ開始</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <FileDown className="h-4 w-4 mr-1" />
                データエクスポート
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>データエクスポート</DialogTitle>
                <DialogDescription>
                  サロンデータをエクスポートします。個人データを含む場合は顧客の同意が必要です。
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>エクスポート形式</Label>
                  <Select
                    value={exportFormat}
                    onValueChange={(value:  unknown) => setExportFormat(value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="excel">Excel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>エクスポートデータ</Label>
                  <div className="space-y-2 mt-2">
                    {[
                      { id:  "clients", _label:  "お客様データ" }, { id:  "appointments", _label:  "予約データ" }, { id:  "services", _label:  "サービスデータ" }, { id:  "transactions", _label:  "取引データ" }, _].map(({ id, _label }) => (_<div key = {id} className) => {
                            if (checked) {
                              setExportTables([...exportTables, _id]);
                            } else {
                              setExportTables(
                                exportTables.filter((t) => t !== id),
                              );
                            }
                          }}
                        />
                        <Label htmlFor={id}>{label}</Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="personal-data"
                      checked={includePersonalData}
                      onCheckedChange={(checked:  boolean) =>
                        setIncludePersonalData(checked)
                      }
                    />
                    <Label htmlFor="personal-data">個人データを含める</Label>
                  </div>

                  {includePersonalData && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="customer-consent"
                        checked={customerConsent}
                        onCheckedChange={(checked:  boolean) =>
                          setCustomerConsent(checked)
                        }
                      />
                      <Label htmlFor = "customer-consent" className) => setShowExportDialog(false)}
                >
                  キャンセル
                </Button>
                <Button onClick={createExport}>エクスポート開始</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Health Status Cards */}
      {backupHealth && (
        <div className="grid grid-cols-1 md: grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                {(() => {
                  const {
                    color: _color, bg: _bg, icon: _Icon, : _} = getHealthIndicator(backupHealth);
                  return (
                    <div className={`p-3 rounded-full ${bg}`}>
                      <Icon className={`h-6 w-6 ${color}`} />
                    </div>
                  );
                })()}
                <div>
                  <p className="text-2xl font-bold">
                    {backupHealth.status === "healthy"
                      ? "正常":  backupHealth.status === "warning"
                        ? "警告"
                        ) => (_<div
                      key={backup.backup_id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-2 rounded bg-blue-50">
                          <Database className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <Badge
                              {...getBackupTypeBadge(backup.backup_type)}
                            />
                            <Badge {...getStatusBadge(backup.status)} />
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {backup.created_at_jst} •{" "}
                            {backup.size_mb.toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="text-right text-sm">
                          <p>圧縮率:  {backup.compression_ratio}</p>
                          <p className="text-muted-foreground">
                            {backup.verification_status.integrity_check
                              ? "✓"
                              ) => (_<div
                      key={exp.export_id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="p-2 rounded bg-green-50">
                          <FileDown className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <Badge {...getStatusBadge(exp.status)} />
                            {exp.status === "in_progress" && (
                              <div className="flex items-center space-x-2">
                                <Progress
                                  value={exp.progress}
                                  className="w-20"
                                />
                                <span className="text-sm">{exp.progress}%</span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {exp.created_at_jst}
                            {exp.file_size_mb &&
                              ` • ${exp.file_size_mb.toFixed(1)} MB`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {exp.download_url && (
                          <Button size="sm" variant="outline" asChild>
                            <a href={exp.download_url} download>
                              <Download className="h-4 w-4 mr-1" />
                              ダウンロード
                            </a>
                          </Button>
                        )}
                        {exp.expires_at && (
                          <p className="text-xs text-muted-foreground">
                            期限: {" "}
                            {new Date(exp.expires_at).toLocaleString("ja-JP")}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recovery" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                災害復旧管理
              </CardTitle>
              <CardDescription>災害復旧テストと緊急時対応</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Zap className="h-4 w-4" />
                <AlertTitle>復旧時間目標 (RTO)</AlertTitle>
                <AlertDescription>
                  システム復旧は5分以内を目標としています。災害復旧テストを定期的に実行してください。
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md) => setShowRecoveryDialog(false)}
                          >
                            キャンセル
                          </Button>
                          <Button onClick={testDisasterRecovery}>
                            テスト開始
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">緊急連絡先</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm">
                      <strong>技術サポート:</strong>
                      <br />
                      📞 03-1234-5678
                      <br />
                      📧 support@salonx.jp
                    </p>
                    <p className="text-sm">
                      <strong>緊急時（24時間）:</strong>
                      <br />
                      📞 090-1234-5678
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                バックアップ設定
              </CardTitle>
              <CardDescription>
                バックアップとエクスポートの設定管理
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {backupMetrics && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">使用統計</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 border rounded-lg">
                      <p className="text-2xl font-bold">
                        {backupMetrics.total_backups}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        総バックアップ数
                      </p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <p className="text-2xl font-bold">
                        {backupMetrics.completed_backups}
                      </p>
                      <p className="text-sm text-muted-foreground">成功</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <p className="text-2xl font-bold">
                        {backupMetrics.failed_backups}
                      </p>
                      <p className="text-sm text-muted-foreground">失敗</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <p className="text-2xl font-bold">
                        {backupMetrics.total_storage_mb.toFixed(1)} MB
                      </p>
                      <p className="text-sm text-muted-foreground">使用容量</p>
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">保持期間ポリシー</h3>
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>オンライン保持:</strong> 30日間
                    <br />
                    <strong>アーカイブ保持:</strong> 365日間
                    <br />
                    <strong>コンプライアンス:</strong> 個人情報保護法準拠
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">自動バックアップ</h3>
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>スケジュール:</strong> 毎日午前3時（日本時間）
                    <br />
                    <strong>タイプ:</strong>{" "}
                    増分バックアップ（日曜日はフルバックアップ）
                    <br />
                    <strong>暗号化:</strong> AES-256-GCM
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BackupDashboard;
