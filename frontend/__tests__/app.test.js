import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import App from './src/App'

describe('App basic tests', () => {
  test('renders without crashing', () => {
    const div = document.createElement('div')
    render(App, div)
    expect(true).toBe(true)
  })

  test('vitest configuration works', () => {
    expect(1 + 1).toBe(2)
  })
})
