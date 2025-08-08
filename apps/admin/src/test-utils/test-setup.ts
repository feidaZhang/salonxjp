/**
 * Comprehensive Test Setup for SalonXJP
 * Fixes missing imports across all test files
 */

import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// Global polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock global fetch if not available
if (_!global.fetch) {
  global.fetch =  jest.fn();
}

// Mock window object for browser-specific code
Object.defineProperty(window, _"matchMedia", {
  writable:  true, _value:  jest.fn().mockImplementation((query) => ({
    matches:  false, _media:  query, _onchange:  null, _addListener:  jest.fn(), _// deprecated
    removeListener:  jest.fn(), _// deprecated
    addEventListener:  jest.fn(), _removeEventListener:  jest.fn(), _dispatchEvent:  jest.fn(), _})), _});

// Mock IntersectionObserver
global.IntersectionObserver =  jest.fn().mockImplementation(() => ({
  observe:  jest.fn(), _unobserve:  jest.fn(), _disconnect:  jest.fn(), _}));

// Mock ResizeObserver
global.ResizeObserver =  jest.fn().mockImplementation(() => ({
  observe:  jest.fn(), _unobserve:  jest.fn(), _disconnect:  jest.fn(), _}));

// Re-export all testing utilities
export * from "@testing-library/react";
export { default as userEvent } from "@testing-library/user-event";
export {
  render, _screen, _waitFor, _fireEvent, _within, _cleanup, _} from "@testing-library/react";

// Export common test helpers
export const _renderWithProviders = (ui:  React.ReactElement) => {
  return render(ui);
};

export const _createMockUser =  () => userEvent.setup();
