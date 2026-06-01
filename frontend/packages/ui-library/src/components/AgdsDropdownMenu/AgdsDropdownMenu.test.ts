/* eslint-disable vue/one-component-per-file */
import { createApp, nextTick } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import {
  AgdsDropdownMenu,
  AgdsDropdownMenuButton,
  AgdsDropdownMenuDivider,
  AgdsDropdownMenuGroup,
  AgdsDropdownMenuItem,
  AgdsDropdownMenuItemLink,
  AgdsDropdownMenuItemRadio,
  AgdsDropdownMenuPanel,
} from './index';

function mountDropdown(onSignOut = vi.fn()) {
  const root = document.createElement('div');
  document.body.append(root);

  const app = createApp({
    components: {
      AgdsDropdownMenu,
      AgdsDropdownMenuButton,
      AgdsDropdownMenuDivider,
      AgdsDropdownMenuGroup,
      AgdsDropdownMenuItem,
      AgdsDropdownMenuItemLink,
      AgdsDropdownMenuItemRadio,
      AgdsDropdownMenuPanel,
    },
    methods: { onSignOut },
    template: `
      <AgdsDropdownMenu id="account-menu" placement="bottom-end">
        <AgdsDropdownMenuButton aria-label="Account menu for Marta Garcia">
          Account menu
        </AgdsDropdownMenuButton>
        <AgdsDropdownMenuPanel>
          <AgdsDropdownMenuGroup label="Service profiles">
            <AgdsDropdownMenuItemRadio checked secondary-text="CSR-1024">Citizen Service Record</AgdsDropdownMenuItemRadio>
            <AgdsDropdownMenuItemRadio :checked="false" secondary-text="Linked profile">Personal services</AgdsDropdownMenuItemRadio>
          </AgdsDropdownMenuGroup>
          <AgdsDropdownMenuDivider />
          <AgdsDropdownMenuGroup label="My account">
            <AgdsDropdownMenuItemLink href="#profile" icon="account">Profile</AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItem icon="sign-out" @click="onSignOut">Sign out</AgdsDropdownMenuItem>
          </AgdsDropdownMenuGroup>
        </AgdsDropdownMenuPanel>
      </AgdsDropdownMenu>
    `,
  });

  app.mount(root);

  return { app, onSignOut, root };
}

describe('AgdsDropdownMenu', () => {
  it('renders a button with menu semantics and a closed panel placeholder', () => {
    const { app, root } = mountDropdown();
    const button = root.querySelector('button');

    expect(button?.getAttribute('aria-haspopup')).toBe('menu');
    expect(button?.getAttribute('aria-controls')).toBe('account-menu-panel');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(button?.getAttribute('aria-label')).toBe('Account menu for Marta Garcia');
    expect(root.querySelector('#account-menu-panel')).not.toBeNull();

    app.unmount();
    root.remove();
  });

  it('opens grouped menu links on click and closes on item click', async () => {
    const { app, root } = mountDropdown();
    const button = root.querySelector('button');

    button?.click();
    await nextTick();

    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('[role="menu"]')).not.toBeNull();
    expect(root.querySelector('[role="group"]')?.textContent).toContain('Service profiles');
    expect(root.querySelector('[role="menuitemradio"]')?.getAttribute('aria-checked')).toBe('true');
    expect(root.querySelector('a[role="menuitem"]')?.getAttribute('href')).toBe('#profile');

    root.querySelector('a[role="menuitem"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();

    expect(button?.getAttribute('aria-expanded')).toBe('false');

    app.unmount();
    root.remove();
  });

  it('supports keyboard opening, active descendant navigation and action click', async () => {
    const { app, onSignOut, root } = mountDropdown();
    const button = root.querySelector('button');

    button?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await nextTick();
    await nextTick();

    const menu = root.querySelector('[role="menu"]');
    expect(menu?.getAttribute('aria-activedescendant')).toContain('account-menu-item');

    menu?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await nextTick();
    menu?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await nextTick();

    expect(onSignOut).toHaveBeenCalled();
    expect(button?.getAttribute('aria-expanded')).toBe('false');

    app.unmount();
    root.remove();
  });

  it('closes on Escape and outside click with focus returned to the trigger', async () => {
    const { app, root } = mountDropdown();
    const button = root.querySelector('button') as HTMLButtonElement;

    button.click();
    await nextTick();

    root.querySelector('[role="menu"]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    await nextTick();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);

    button.click();
    await nextTick();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();

    expect(button.getAttribute('aria-expanded')).toBe('false');

    app.unmount();
    root.remove();
  });
});
