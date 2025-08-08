# POS Demo Components

**🚨 SECURITY WARNING: These are demonstration components only and should never be imported into production source code.**

## Overview

This directory contains demo components that were moved from the production source directory (`src/components/pos/`) to prevent security vulnerabilities and deployment issues.

## Demo Components

### POSTransactionDemo.tsx
- **Purpose**: Demonstrates atomic transaction system with inventory integration
- **Features**: Offline queue, cash drawer session, conflict resolution
- **Contains**: Hardcoded demo data, sample service items
- **Security Risk**: Contains demo payment flows that bypass real validation

### ReceiptWorkflowDemo.tsx
- **Purpose**: Professional Japanese receipt system integration demonstration
- **Features**: Complete workflow from transaction to email/print
- **Contains**: Cultural compliance examples (税込 pricing, お客様 terminology)
- **Security Risk**: May contain mock email sending without real validation

### ReceiptWorkflowIntegration.tsx
- **Purpose**: Complete receipt workflow orchestration demo
- **Features**: Integration of ReceiptPreview, EmailConfirmation, and ReceiptHistory
- **Contains**: Performance benchmark code and workflow state management
- **Security Risk**: May bypass authentication in demo mode

### DiscountSystemExample.tsx
- **Purpose**: Discount and pricing system demonstration
- **Features**: Various discount types and pricing calculations
- **Contains**: Business logic examples for Japanese salon pricing

## Usage Guidelines

### ✅ Appropriate Usage
- Learning and understanding POS system patterns
- Testing component integration approaches
- Development reference for implementing similar features
- Training and documentation purposes

### ❌ Prohibited Usage
- **NEVER** import these components in production source code
- **NEVER** deploy these components to production environments
- **NEVER** use demo data or hardcoded values in real applications
- **NEVER** rely on security bypasses present in demo code

## Security Measures

1. **Isolated Location**: Moved from `src/` to `examples/` to prevent accidental production use
2. **Clear Documentation**: Explicit warnings about security risks
3. **Separate Index**: Not exported through main component index files
4. **Naming Convention**: All components clearly marked as "Demo" or "Example"

## Development Notes

If you need to reference these components for implementation:

1. **Extract Patterns Only**: Copy the architectural patterns, not the implementation
2. **Remove Demo Data**: Replace all hardcoded values with proper data sources  
3. **Add Proper Validation**: Implement real authentication and validation
4. **Follow Security Best Practices**: Remove any development bypasses

## Migration History

**Date**: 2025-08-06
**Action**: Moved demo components from production source to examples directory
**Reason**: Critical security fix to prevent demo code deployment
**Files Moved**:
- `src/components/pos/POSTransactionDemo.tsx` → `examples/pos/POSTransactionDemo.tsx`
- `src/components/pos/ReceiptWorkflowDemo.tsx` → `examples/pos/ReceiptWorkflowDemo.tsx`
- `src/components/pos/ReceiptWorkflowIntegration.tsx` → `examples/pos/ReceiptWorkflowIntegration.tsx`

## Contact

If you have questions about using these demo components or need help implementing similar features in production code, please refer to the main project documentation and follow established security guidelines.

**Remember: When in doubt, treat as production code and implement proper security measures.**