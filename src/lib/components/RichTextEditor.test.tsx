import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RichTextEditor } from './RichTextEditor';

describe('RichTextEditor', () => {
  it('renders A2 Ribbon Tabs by default with Home, Insert, Table, and View tabs', () => {
    render(<RichTextEditor defaultValue="<p>Hello world</p>" />);

    expect(screen.getByRole('tab', { name: 'Home' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Insert' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Table' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'View' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Emoticon' })).toBeInTheDocument();
  });

  it('switches to flat toolbar when toolbar prop is provided', () => {
    render(
      <RichTextEditor
        toolbar={['bold', 'italic', 'table']}
        defaultValue="<p>Compact mode</p>"
      />
    );

    expect(screen.queryByRole('tab', { name: 'Home' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Italic' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Table' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Emoticon' })).not.toBeInTheDocument();
  });

  it('applies theme preset, CSS variable overrides, and dimensions', () => {
    const { container } = render(
      <RichTextEditor
        theme="dark"
        width={640}
        minHeight={280}
        themeOverrides={{ ribbonBg: '#123456', iconColor: '#abcdef' }}
      />
    );

    const root = container.querySelector('.rte-root') as HTMLElement;
    expect(root).toHaveAttribute('data-theme', 'slate-dark');
    expect(root.style.getPropertyValue('--rte-width')).toBe('640px');
    expect(root.style.getPropertyValue('--rte-min-height')).toBe('280px');
    expect(root.style.getPropertyValue('--rte-ribbon-bg')).toBe('#123456');
    expect(root.style.getPropertyValue('--rte-icon-color')).toBe('#abcdef');
  });

  it('supports custom registered toolbar tools', () => {
    const onExecute = vi.fn();
    render(
      <RichTextEditor
        toolbar={['bold', 'myTool']}
        customTools={[
          {
            id: 'myTool',
            label: 'Insert Badge',
            icon: <span>★</span>,
            onExecute,
          },
        ]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Insert Badge' }));
    expect(onExecute).toHaveBeenCalledTimes(1);
  });

  it('opens the searchable emoticon picker and inserts the selected emoji', () => {
    const onChange = vi.fn();
    render(<RichTextEditor defaultValue="<p>Hi </p>" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Emoticon' }));
    const search = screen.getByRole('searchbox', { name: 'Search emoticons' });
    fireEvent.change(search, { target: { value: 'party popper' } });

    fireEvent.click(screen.getByRole('button', { name: 'Insert Party popper' }));
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls.at(-1)?.[0]).toContain('🎉');
  });

  it('shows URL-only fallback hint when onImageUpload is omitted', () => {
    render(<RichTextEditor defaultValue="<p>Test</p>" />);

    fireEvent.click(screen.getByRole('button', { name: 'Image' }));
    expect(screen.getByText(/onImageUpload/i)).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Upload' })).not.toBeInTheDocument();
  });

  it('opens keyboard shortcuts modal from the status bar hint', () => {
    render(<RichTextEditor defaultValue="<p>Shortcuts test</p>" />);

    fireEvent.click(screen.getByRole('button', { name: /for shortcuts/i }));
    expect(screen.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
    expect(screen.getByText('Undo last change')).toBeInTheDocument();
  });

  it('sanitizes malicious HTML passed via defaultValue', () => {
    const { container } = render(
      <RichTextEditor defaultValue='<p>Safe</p><script>window.__xss=1</script><img src="x" onerror="window.__xss=2" />' />
    );

    expect(container.innerHTML).not.toContain('<script');
    expect(container.innerHTML).not.toContain('onerror');
    expect(container.textContent).toContain('Safe');
  });
});
