# SalonX Tablet Examples

This directory contains demonstration components and usage examples for the SalonX tablet application. These components are **NOT part of the production build** and should only be used for development, testing, and documentation purposes.

## Purpose

The examples serve as:
- **Development Reference**: Show proper usage patterns and best practices
- **API Documentation**: Demonstrate component APIs and integration patterns
- **Integration Testing**: Provide test scenarios for component interactions
- **Feature Demonstrations**: Showcase advanced features and capabilities

## Directory Structure

```
examples/
├── appointments/               # Appointment system examples
│   ├── CalendarDayViewExample.tsx
│   ├── CalendarWeekViewExample.tsx
│   ├── AppointmentDetailsModalExample.tsx
│   ├── RealtimeCalendarExample.tsx
│   ├── BreakTimeIntegrationExample.tsx
│   ├── StaffFilterDropdownExample.tsx
│   └── index.ts               # Example exports
└── index.ts                   # Main examples entry point
```

## Usage Guidelines

### ✅ Appropriate Uses
- Import for development and testing
- Reference for implementation patterns
- Copy patterns for new features
- Documentation and training

### ❌ Inappropriate Uses
- **Never import in production components**
- Don't include in production builds
- Don't modify for production use cases
- Don't use as base for critical features

## Importing Examples

```typescript
// Development/testing imports only
import { CalendarDayViewExample } from '../examples/appointments'

// For development demos
import * as Examples from '../examples'
```

## Anti-Pattern Prevention

This separation follows the SalonX project's **anti-pattern prevention strategy**:

> **"Demo components in production src/"** - demos belong in demo/ folders, never in src/

By moving example components here, we:
- Keep production code clean and focused
- Prevent accidental production usage
- Maintain clear separation of concerns
- Follow established project conventions

## Cultural Compliance

Even example components follow Japanese cultural requirements:
- Use `お客様` for customer references
- Apply proper keigo in error messages
- Format dates as `YYYY年MM月DD日`
- Include tax-inclusive pricing (`税込`)

## Testing

Examples are excluded from production test coverage but may have their own test suites for validation purposes.

## Contributing

When adding new examples:
1. Place in appropriate subdirectory
2. Follow naming convention: `*Example.tsx`
3. Include comprehensive documentation
4. Ensure cultural compliance
5. Update relevant index files