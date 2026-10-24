import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import PickupSummary from './PickupSummary';
afterEach(cleanup);
describe('nationwide pickup summary', () => {
  it.each(['Central Delhi 110001', 'Mumbai Maharashtra 400001', 'Guwahati Assam 781001', 'Pattambi Kerala 679303'])('does not guess distance or promise free pickup for %s', address => {
    render(<PickupSummary address={address} scrapItems={[{ id: '1', material: 'Iron', category: 'Metal', quantity: '20', estimatedValue: 600 }]} />);
    expect(screen.getByText('To confirm')).toBeInTheDocument();
    expect(screen.getByText('Before transport:')).toBeInTheDocument();
    expect(screen.getAllByText('₹600')).toHaveLength(2);
    expect(screen.queryByText(/FREE|5km|Distance:/i)).toBeNull();
  });
});
