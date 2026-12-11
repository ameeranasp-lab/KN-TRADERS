import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import Graph from './MaterialPriceGraph';
afterEach(cleanup);
it('shows actual rises and allows period switching', () => {
const now=Date.now();render(<Graph material="Copper" unit="kg" loading={false} incomplete={false} points={[{rate:100,recorded_at:new Date(now-10*86400000).toISOString()},{rate:110,recorded_at:new Date(now-1000).toISOString()}]} />);
expect(screen.getByRole('img')).toBeInTheDocument();expect(screen.getByText(/Rise/)).toHaveTextContent('10.00%');fireEvent.click(screen.getByRole('button',{name:'Copper 7-day history'}));expect(screen.queryByRole('img')).toBeNull();expect(screen.getByText(/Not enough recorded/)).toBeInTheDocument();
});
it('does not draw invented history',()=>{render(<Graph material="Copper" unit="kg" loading={false} incomplete={false} points={[]} />);expect(screen.queryByRole('img')).toBeNull();});
