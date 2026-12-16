import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('Itsuki Studio landing page', () => {
  it('renders the hero, the shop, about and contact sections', () => {
    render(<App/>);
    expect(screen.getByRole('heading', { level: 1, name: /light, printed for the way you live/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^kumo$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^akari$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /a small studio/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /let's make something glow/i })).toBeInTheDocument();
  });

  it('offers to order a lamp on WhatsApp', async () => {
    const user = userEvent.setup();
    render(<App/>);
    const buttons = screen.getAllByRole('button', { name: /order on whatsapp/i });
    await user.click(buttons[0]);
    expect(screen.getByRole('status')).toHaveTextContent(/opening (whatsapp|instagram)/i);
  });

  it('fills the custom lamp request from the builder', async () => {
    const user = userEvent.setup();
    render(<App/>);
    const builder = screen.getByRole('region', { name: /your lamp, your colours/i });
    await user.click(within(builder).getByRole('button', { name: /ocean blue shade/i }));
    await user.click(within(builder).getByRole('button', { name: /matte black base/i }));
    await user.click(within(builder).getByRole('button', { name: /request this lamp on whatsapp/i }));
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('confirms a newsletter sign-up', async () => {
    const user = userEvent.setup();
    render(<App/>);
    await user.type(screen.getByLabelText(/studio notes/i), 'hello@example.com');
    await user.click(screen.getByRole('button', { name: /subscribe/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/thank you/i);
  });
});
