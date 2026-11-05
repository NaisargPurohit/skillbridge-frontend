import React, { useState } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { Dialog } from '../Dialog.jsx';

function DialogTestWrapper({ onClose = vi.fn() }) {
  const [isOpen, setIsOpen] = useState(true);

  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  return (
    <div>
      <button id="trigger-btn" type="button">
        Trigger Button
      </button>
      <Dialog
        isOpen={isOpen}
        onClose={handleClose}
        title="Test Modal Title"
        description="This is modal description"
      >
        <button id="modal-first-btn" type="button">
          First Inside
        </button>
        <button id="modal-second-btn" type="button">
          Second Inside
        </button>
      </Dialog>
    </div>
  );
}

describe('Dialog Accessibility & Keyboard Navigation', () => {
  it('renders modal dialog and passes axe check', async () => {
    const { baseElement } = render(<DialogTestWrapper />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Test Modal Title')).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('closes dialog on Escape key press', async () => {
    const onClose = vi.fn();
    render(<DialogTestWrapper onClose={onClose} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('traps focus inside dialog on Tab and Shift+Tab', async () => {
    render(<DialogTestWrapper />);

    const dialog = screen.getByRole('dialog');
    const closeBtn = screen.getByRole('button', { name: /close dialog/i });
    const secondBtn = screen.getByRole('button', { name: /second inside/i });

    // Focus starts inside dialog
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true);
    });

    // Focus last element
    secondBtn.focus();
    expect(document.activeElement).toBe(secondBtn);

    // Tab wraps around to first focusable (close button)
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(closeBtn);

    // Shift+Tab from close button wraps back to last element (secondBtn)
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(secondBtn);
  });

  it('restores focus to original trigger element upon close', async () => {
    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button id="open-btn" onClick={() => setOpen(true)}>
            Open Dialog
          </button>
          <Dialog isOpen={open} onClose={() => setOpen(false)} title="Restore Test">
            <button id="action-btn" onClick={() => setOpen(false)}>
              Close
            </button>
          </Dialog>
        </div>
      );
    }

    const user = userEvent.setup();
    render(<Host />);

    const openBtn = screen.getByRole('button', { name: /open dialog/i });
    openBtn.focus();
    expect(document.activeElement).toBe(openBtn);

    await user.click(openBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(document.activeElement).toBe(openBtn);
    });
  });

  it('keeps focus while typing into a controlled input inside Dialog without losing focus per keystroke', async () => {
    function ControlledDialog() {
      const [isOpen, setIsOpen] = useState(true);
      const [text, setText] = useState('');
      return (
        <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Typing Focus Test">
          <label htmlFor="test-input">Test Field</label>
          <input
            id="test-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Dialog>
      );
    }

    const user = userEvent.setup();
    render(<ControlledDialog />);

    const input = screen.getByLabelText('Test Field');
    const sentence = 'This is a long sentence typed into a dialog to verify focus persistence.';
    expect(sentence.length).toBeGreaterThanOrEqual(40);

    await user.type(input, sentence);

    expect(input).toHaveValue(sentence);
    expect(document.activeElement).toBe(input);
  });
});
