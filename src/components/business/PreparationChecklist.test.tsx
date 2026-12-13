import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Checklist from './PreparationChecklist';
afterEach(()=>{cleanup();localStorage.clear();});
it('tracks real progress independently per service and uses the correct enquiry destination',()=>{
 render(<MemoryRouter><Checklist/></MemoryRouter>);fireEvent.click(screen.getByText('Prepare a better enquiry'));fireEvent.click(screen.getAllByRole('checkbox')[0]);expect(screen.getByRole('progressbar')).toHaveAttribute('value','1');expect(screen.getByRole('link',{name:'Continue with this service'})).toHaveAttribute('href','/booking');
 fireEvent.click(screen.getByRole('button',{name:'Logistics'}));expect(screen.getByRole('progressbar')).toHaveAttribute('value','0');expect(screen.getByText('List the cargo weight, dimensions and packaging.')).toBeVisible();expect(screen.getByRole('link',{name:'Continue with this service'})).toHaveAttribute('href','/enquiry?service=LOGISTICS');
 fireEvent.click(screen.getByRole('button',{name:'Property'}));expect(screen.getByRole('link',{name:'Continue with this service'})).toHaveAttribute('href','/enquiry?service=PROPERTY');fireEvent.click(screen.getByRole('button',{name:'Scrap trading'}));expect(screen.getByRole('progressbar')).toHaveAttribute('value','1');
});
