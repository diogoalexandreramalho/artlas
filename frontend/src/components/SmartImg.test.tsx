import { fireEvent, render, screen } from '@testing-library/react';

import { SmartImg } from '@/components/SmartImg';

describe('SmartImg', () => {
  it('renders the image when a src is given', () => {
    render(<SmartImg src="https://example.org/mona-lisa.jpg" alt="Mona Lisa" title="Mona Lisa" />);
    const img = screen.getByRole('img', { name: 'Mona Lisa' });
    expect(img.tagName).toBe('IMG');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('shows a typeset title card when src is missing', () => {
    render(<SmartImg src={null} alt="Guernica" title="Guernica" subtitle="Pablo Picasso" />);
    const card = screen.getByRole('img', { name: 'Guernica' });
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveTextContent('Guernica');
    expect(card).toHaveTextContent('Pablo Picasso');
  });

  it('falls back to the title card when the image fails to load', () => {
    render(<SmartImg src="https://example.org/broken.jpg" alt="The Scream" title="The Scream" />);
    fireEvent.error(screen.getByRole('img', { name: 'The Scream' }));
    const card = screen.getByRole('img', { name: 'The Scream' });
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveTextContent('The Scream');
  });
});
