import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button } from '@/components/ui/button';

describe('Componente Button', () => {
  it('deve renderizar o botão corretamente', () => {
    render(<Button>Confirmar</Button>);

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
  });

  it('deve executar a ação ao clicar', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Confirmar</Button>);

    await user.click(screen.getByRole('button', { name: 'Confirmar' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('deve permanecer desabilitado quando necessário', () => {
    render(<Button disabled>Confirmar</Button>);

    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeDisabled();
  });
});
