# SalonXJP Claude Code Project Configuration

This directory contains project-specific Claude Code configuration for the SalonXJP Japanese salon management system.

## 🔧 Hook System Overview

### Pre-Tool-Use Hooks (Quality Enforcement)
- **TypeScript Safety**: Zero tolerance for `any` types
- **Professional Naming**: Enforces camelCase, PascalCase conventions
- **Japanese Compliance**: Validates お客様 terminology usage
- **Multi-tenant Architecture**: Checks salon_id requirements

### Post-Tool-Use Hooks (Development Tracking)
- **Activity Logging**: Tracks development sessions with Japanese timestamps
- **Quality Metrics**: Monitors code quality and cultural compliance
- **Project Analytics**: Development velocity and pattern analysis

## 📁 Scripts Directory

### Core Quality Enforcement
- `claude-pre-hook.sh` - Main pre-hook orchestrator
- `prevent-any-types.js` - TypeScript `any` type prevention
- `prevent-naming-violations.js` - Professional naming enforcement
- `japanese-compliance-check.js` - Cultural compliance validation
- `salonx-post-hook.sh` - Development activity logging

### Script Features

#### `prevent-any-types.js`
- Detects all forms of TypeScript `any` usage
- Provides SalonXJP-specific type suggestions
- Enforces multi-tenant type patterns (salon_id requirements)
- Zero tolerance policy with educational error messages

#### `prevent-naming-violations.js`
- **CRITICAL**: Blocks Marvel/fictional character references
- Enforces professional business naming conventions
- Validates Japanese cultural terminology compliance
- Context-aware checking (database vs. application code)

#### `japanese-compliance-check.js`
- Ensures お客様 terminology in customer-facing contexts
- Validates Japanese name formatting (family given 様)
- Checks currency formatting (¥1,100 税込)
- Enforces polite keigo in error messages

## 🎌 Cultural Compliance Standards

### Required Terminology
- **Customer References**: お客様 (never customer/client/user in UI)
- **Name Format**: 田中 太郎 様 (family given honorific)
- **Currency**: ¥1,100 (税込) - tax-inclusive pricing
- **Dates**: YYYY年MM月DD日 for Japanese displays
- **Error Messages**: 申し訳ございません (polite keigo)

### Professional Standards
- **Zero Tolerance**: No Marvel/fictional character references
- **Business Focus**: Professional salon management terminology
- **Type Safety**: Strict TypeScript with no `any` types
- **Multi-tenant**: salon_id required in all data types

## 📊 Development Metrics

### Tracking Features
- Daily edit counts and development velocity
- Japanese character usage (cultural compliance indicator)
- Salon-specific business term frequency
- Code quality metrics (lines, complexity)
- Development session timing (business hours vs. extended)

### Log Files
- `logs/salonx-development.log` - Main development activity
- `logs/quality-metrics-YYYY-MM-DD.log` - Daily quality metrics
- `logs/daily-edits-YYYY-MM-DD.count` - Daily edit counters

## 🚀 Usage

### Automatic Hook Execution
Hooks run automatically on Edit/MultiEdit/Write operations when working in the SalonXJP project directory.

### Manual Script Execution
```bash
# Check TypeScript any types
./scripts/prevent-any-types.js --check-file path/to/file.ts

# Validate naming conventions
./scripts/prevent-naming-violations.js --check-file path/to/file.tsx

# Check Japanese compliance
./scripts/japanese-compliance-check.js --check-file path/to/component.tsx
```

### Hook Status Messages
- ✅ Green: All checks passed
- ⚠️ Yellow: Warnings (non-blocking)
- 🚫 Red: Violations detected (operation blocked)

## 🛠️ Troubleshooting

### Common Issues
1. **Script not found**: Ensure scripts are executable (`chmod +x scripts/*.sh`)
2. **Node.js required**: All .js scripts require Node.js runtime
3. **Path issues**: Hooks use relative paths from project root

### Disabling Hooks Temporarily
Edit `.claude/settings.json` and comment out hook configurations, or set global Claude Code settings to override project settings.

## 📚 Integration with CLAUDE.md

This configuration works in conjunction with:
- `/Users/jonathansoh/.claude/CLAUDE.md` - Global agent configurations
- `./CLAUDE.md` - Project-specific development guidelines
- Agent specializations for SalonXJP development workflows

## 🔄 Updates and Maintenance

### Regular Updates
- Review and update cultural compliance patterns
- Add new professional naming patterns as needed
- Update multi-tenant validation rules
- Maintain development metrics and reporting

### Version History
- v1.0: Initial SalonXJP-specific hook implementation
- Enhanced with Japanese cultural compliance checking
- Professional standards enforcement (zero Marvel references)
- Multi-tenant architecture validation