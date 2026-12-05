import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Itsuki Studio landing page', () => {
  beforeEach(() => localStorage.clear());

  it('renders the hero, the shop, about and contact sections', () => {
    render(<App/>);
    expect(screen.getByRole('heading', { level: 1, name: /light, printed for the way you live/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /wave lamp/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /geometric lamp/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /a small studio/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /let's make something glow/i })).toBeInTheDocument();
  });

  it('adds a lamp to the bag and shows the floating checkout bar', async () => {
    const user = userEvent.setup();
    render(<App/>);
    await user.click(screen.getByRole('button', { name: /add wave lamp to bag/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/wave lamp added to your bag/i);
    expect(screen.getByText(/1 in your bag/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open bag, 1 item/i })).toBeInTheDocument();
  });

  it('fills the contact message from the custom lamp builder', async () => {
    const user = userEvent.setup();
    render(<App/>);
    const builder = screen.getByRole('region', { name: /your lamp, your colours/i });
    await user.click(within(builder).getByRole('button', { name: /sage shade/i }));
    await user.click(within(builder).getByRole('button', { name: /charcoal base/i }));
    await user.click(within(builder).getByRole('button', { name: /request this lamp/i }));
    const message = screen.getByLabelText(/message/i) as HTMLTextAreaElement;
    expect(message.value).toMatch(/shade colour: sage/i);
    expect(message.value).toMatch(/base colour: charcoal/i);
  });

  it('confirms a newsletter sign-up', async () => {
    const user = userEvent.setup();
    render(<App/>);
    await user.type(screen.getByLabelText(/studio notes/i), 'hello@example.com');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/thank you/i);
  });
});
