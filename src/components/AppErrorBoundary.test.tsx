import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AppErrorBoundary from './AppErrorBoundary';
afterEach(()=>{cleanup();vi.restoreAllMocks();document.head.innerHTML='';});
describe('view failure recovery',()=>{
 it('shows branded recovery and excludes an unavailable view from indexing without exposing the error',()=>{
  vi.spyOn(console,'error').mockImplementation(()=>{});
  function Broken():React.ReactElement{throw new Error('private implementation details');}
  render(<AppErrorBoundary><Broken/></AppErrorBoundary>);
  expect(screen.getByRole('heading',{name:'This view could not load.'})).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Call KN TRADERS'})).toHaveAttribute('href','tel:+919497871067');
  expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
  expect(screen.queryByText('private implementation details')).toBeNull();
 });
});
