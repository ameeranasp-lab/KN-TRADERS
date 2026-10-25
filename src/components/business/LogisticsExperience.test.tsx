import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import LogisticsExperience from './LogisticsExperience';
afterEach(()=>{cleanup();vi.restoreAllMocks();});
describe('logistics enquiry handoff',()=>{
 it('retains the route and cargo through review and hands off to WhatsApp without a booking claim',()=>{
  const open=vi.spyOn(window,'open').mockReturnValue(null);
  render(<LogisticsExperience/>);
  fireEvent.change(screen.getByLabelText('Collection address, city & PIN *'),{target:{value:'Pattambi, Kerala 679303'}});
  fireEvent.change(screen.getByLabelText('Delivery address, city & PIN *'),{target:{value:'Kochi, Kerala 682001'}});
  fireEvent.click(screen.getByRole('button',{name:'Continue'}));
  fireEvent.change(screen.getByLabelText('Describe your goods *'),{target:{value:'Steel machine parts'}});
  fireEvent.change(screen.getByLabelText('Approximate total weight'),{target:{value:'800'}});
  fireEvent.click(screen.getByRole('button',{name:'Back'}));
  expect(screen.getByLabelText('Collection address, city & PIN *')).toHaveValue('Pattambi, Kerala 679303');
  fireEvent.click(screen.getByRole('button',{name:'Continue'}));
  expect(screen.getByLabelText('Describe your goods *')).toHaveValue('Steel machine parts');
  fireEvent.click(screen.getByRole('button',{name:'Continue'}));
  fireEvent.change(screen.getByLabelText('Your name *'),{target:{value:'Test customer'}});
  fireEvent.change(screen.getByLabelText('Contact number *'),{target:{value:'+919000000000'}});
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button',{name:'Review in WhatsApp'}));
  expect(open).toHaveBeenCalledOnce();
  const url=new URL(open.mock.calls[0][0] as string);
  expect(url.origin+url.pathname).toBe('https://wa.me/919497871067');
  expect(url.searchParams.get('text')).toContain('Steel machine parts');
  expect(url.searchParams.get('text')).toContain('800 kg');
  expect(url.searchParams.get('text')).toContain('This is an enquiry.');
  expect(screen.queryByText(/booking confirmed|successfully booked/i)).toBeNull();
 });
 it('requires contact details and acknowledgement before handoff',()=>{
  const open=vi.spyOn(window,'open').mockReturnValue(null);
  render(<LogisticsExperience/>);
  fireEvent.click(screen.getByRole('button',{name:'Continue'}));
  expect(screen.getByLabelText('Collection address, city & PIN *')).toBeRequired();
  expect(open).not.toHaveBeenCalled();
 });
});
