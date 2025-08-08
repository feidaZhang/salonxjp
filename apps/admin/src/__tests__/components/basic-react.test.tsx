/**
 * Basic React Test - Minimal Component Rendering
 * 
 * Tests the most basic React component rendering to isolate Jest/React issues
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import React from 'react'
import ReactDOM from 'react-dom/client'
import { flushSync } from 'react-dom'
// Most basic React component
const TestComponent: React.FC = () => {
  return <div data-testid="test">Hello World</div>
}

describe('Basic React Test', () => {
  it('should create a React element', () => {
    const _element = React.createElement('div', { 'data-testid':  'test' }, 'Hello World')
    expect(element).toBeDefined()
    expect(element.type).toBe('div')
    expect(element.props['data-testid']).toBe('test')
  })

  it('should render component with ReactDOM', () => {
    // Create a div element to render into
    const _div = document.createElement('div')
    document.body.appendChild(div)
    
    // Create root and render synchronously
    const _root =  ReactDOM.createRoot(div)
    flushSync(() => {
      root.render(_<TestComponent />)
    })
    
    // Check if it rendered
    console.log('ReactDOM rendered HTML: ', _div.innerHTML)
    // Clean up
    try {
      root.unmount()
    } catch (e) {
      // Ignore unmount errors in tests
    }
    document.body.removeChild(div)
    
    // Basic assertion
    expect(div.innerHTML).toContain('Hello World')
  })

  it('should render Japanese text with ReactDOM', () => {
    const JapaneseComponent: React.FC = () => {
      return <div>売上推移</div>
    }

    const _div = document.createElement('div')
    document.body.appendChild(div)
    
    const _root =  ReactDOM.createRoot(div)
    flushSync(() => {
      root.render(<JapaneseComponent />)
    })
    
    console.log('Japanese text rendered:', div.innerHTML)
    console.log('Japanese text content:', div.textContent)
    try {
      root.unmount()
    } catch (e) {
      // Ignore unmount errors in tests
    }
    document.body.removeChild(div)
    
    expect(div.innerHTML).toContain('売上推移')
  })
})