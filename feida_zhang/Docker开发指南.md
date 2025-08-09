# SalonXJP Docker 开发指南

## 🚀 快速启动（使用 Docker）

### 前置要求
- Docker Desktop（仅需要这一个软件）
- 8GB+ RAM
- 10GB 可用磁盘空间

### 安装 Docker Desktop
```bash
# macOS 用户
brew install --cask docker

# 或者从官网下载
# https://www.docker.com/products/docker-desktop/

# 启动 Docker Desktop
open -a Docker
```

## 📦 三种 Docker 开发方案

### 方案 1: 完整开发环境（推荐）
**包含**: Web Admin + Supabase 完整栈

```bash
cd /Users/feida/Desktop/storehub/salonxjp/apps/admin

# 使用提供的脚本启动
./docker-start.sh

# 或直接使用 docker-compose
docker-compose up -d

# 访问服务
# - Web Admin: http://localhost:3000
# - Supabase DB: localhost:54322
# - Auth Service: localhost:9999
```

### 方案 2: 生产演示环境
**包含**: 优化的生产版本 + 监控

```bash
cd /Users/feida/Desktop/storehub/salonxjp

# 启动生产演示
docker-compose -f docker-compose.claude.yml up -d

# 访问服务
# - Web Admin: http://localhost:3000
# - Prometheus监控: http://localhost:9090
# - 自动健康检查和日语合规性验证
```

### 方案 3: 简化版开发环境
**包含**: 仅 Web Admin（使用远程 Supabase）

```bash
cd /Users/feida/Desktop/storehub/salonxjp/apps/admin

# 创建 .env 文件（如果使用远程 Supabase）
cat > .env << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
EOF

# 启动简化版
docker-compose -f docker-compose.simple.yml up -d
```

## 🛠️ 开发工作流

### 1. 启动开发环境
```bash
cd /Users/feida/Desktop/storehub/salonxjp/apps/admin

# 启动所有服务
docker-compose up -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f salonx-admin
```

### 2. 代码热重载
- 修改 `apps/admin/` 下的任何代码
- Docker 会自动检测变化并重新编译
- 浏览器自动刷新显示最新改动

### 3. 数据库管理
```bash
# 连接到数据库
docker exec -it salonx-supabase-db psql -U postgres

# 运行迁移
docker exec -it salonx-admin-portal pnpm run db:migrate

# 重置数据库
docker exec -it salonx-admin-portal pnpm run db:reset
```

### 4. 依赖管理
```bash
# 添加新依赖
docker exec -it salonx-admin-portal pnpm add [package-name]

# 更新依赖
docker exec -it salonx-admin-portal pnpm update

# 清理和重装
docker-compose down
docker-compose up --build
```

## 📱 Flutter Tablet App 开发

**注意**: Flutter 应用不适合在 Docker 中开发，原因：
- 需要 iOS/Android SDK
- 需要设备模拟器
- 性能要求高（60fps）

Flutter 开发仍需本地环境：
```bash
# 本地安装 Flutter
brew install --cask flutter

# 进入 tablet 目录
cd apps/tablet-flutter

# 安装依赖
flutter pub get

# 运行应用
flutter run -d chrome  # Web 版本
flutter run -d ios     # iOS 模拟器
```

## 🔧 常用 Docker 命令

### 服务管理
```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f [service-name]
```

### 故障排查
```bash
# 清理所有容器和卷
docker-compose down -v

# 重建镜像
docker-compose build --no-cache

# 进入容器调试
docker exec -it salonx-admin-portal sh

# 查看容器资源使用
docker stats

# 清理未使用的资源
docker system prune -a
```

## 📊 监控和调试

### 健康检查
```bash
# 检查服务健康状态
curl http://localhost:3000/api/health

# 查看 Docker 健康检查
docker inspect salonx-admin-portal | grep -A 10 Health
```

### 性能监控（使用 claude.yml）
```bash
# 启动带监控的环境
docker-compose -f docker-compose.claude.yml up -d

# 访问 Prometheus
open http://localhost:9090

# 查看性能指标
# - 响应时间
# - 内存使用
# - CPU 使用率
```

## 🎯 Docker vs 本地开发对比

| 特性 | Docker 开发 | 本地开发 |
|------|------------|----------|
| **环境一致性** | ✅ 100% 一致 | ⚠️ 依赖本地配置 |
| **安装复杂度** | ✅ 仅需 Docker | ❌ 需要多个工具 |
| **启动速度** | ⚠️ 首次较慢 | ✅ 较快 |
| **资源占用** | ⚠️ 较高 | ✅ 较低 |
| **热重载** | ✅ 支持 | ✅ 支持 |
| **调试** | ⚠️ 需要配置 | ✅ 直接调试 |
| **Flutter 开发** | ❌ 不支持 | ✅ 完全支持 |

## 💡 最佳实践建议

### 推荐的混合开发模式

1. **后端/数据库**: 使用 Docker
   - Supabase 服务
   - PostgreSQL 数据库
   - 认证服务

2. **Web Admin**: 可选 Docker 或本地
   - 简单开发用 Docker
   - 需要调试用本地

3. **Flutter Tablet**: 必须本地
   - 需要原生开发工具
   - 性能要求高

### 完整开发环境启动顺序
```bash
# 1. 启动 Docker 服务（后端）
cd /Users/feida/Desktop/storehub/salonxjp/apps/admin
docker-compose up -d supabase-db supabase-auth

# 2. 启动 Web Admin（可选 Docker 或本地）
# Docker 方式
docker-compose up -d salonx-admin

# 或本地方式
pnpm dev

# 3. 启动 Flutter（必须本地）
cd ../tablet-flutter
flutter run -d chrome
```

## 🚨 注意事项

1. **端口冲突**: 确保端口 3000, 54322, 9999 未被占用
2. **Docker 内存**: 分配至少 4GB 内存给 Docker Desktop
3. **文件权限**: macOS 可能需要授权 Docker 访问项目目录
4. **网络问题**: 确保 Docker 网络正常（`docker network ls`）

## 📝 环境变量配置

创建 `.env` 文件用于 Docker 开发：

```bash
# apps/admin/.env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
POSTGRES_PASSWORD=salonx_dev_password
JWT_SECRET=super-secret-jwt-token-with-at-least-32-characters-long
NODE_ENV=development
NEXT_PUBLIC_AUTH_BYPASS=true
```

## 🔄 切换开发模式

### 从 Docker 切换到本地
```bash
# 停止 Docker 服务
docker-compose down

# 安装本地依赖
pnpm install

# 启动本地开发
pnpm dev
```

### 从本地切换到 Docker
```bash
# 停止本地服务（Ctrl+C）

# 清理本地 node_modules（可选）
rm -rf node_modules

# 启动 Docker
docker-compose up -d
```

---

*更新时间: 2025-08-09*
*适用版本: SalonXJP v1.0.0*