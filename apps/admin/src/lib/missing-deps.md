# Missing Dependencies for Schedule Components

The following dependencies need to be added to package.json:

```bash
npm install @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-alert-dialog
```

Or if using yarn:

```bash
yarn add @radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-alert-dialog
```

These are required for:
- Dialog components in BreakTimeManager and AvailabilityCalendar
- Tabs components in StaffSchedule
- Alert components for error handling

## Alternative Solution

If you cannot install these dependencies right now, you can create simple versions of these components as we did with the toast utility.