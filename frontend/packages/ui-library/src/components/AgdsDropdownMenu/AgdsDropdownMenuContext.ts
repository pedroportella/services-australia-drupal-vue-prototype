import { type InjectionKey, type Ref, inject } from 'vue';

export type AgdsDropdownMenuPlacement = 'bottom' | 'bottom-start' | 'bottom-end';

export type AgdsDropdownMenuItemRegistration = {
  id: string;
  element: HTMLElement;
};

export type AgdsDropdownMenuContext = {
  activeDescendantId: Ref<string | undefined>;
  buttonId: string;
  closeMenu: () => void;
  isMenuOpen: Ref<boolean>;
  menuId: string;
  openMenu: () => void;
  panelId: string;
  placement: AgdsDropdownMenuPlacement;
  registerItem: (item: AgdsDropdownMenuItemRegistration) => void;
  setActiveItemByOffset: (offset: number) => void;
  setFirstItemActive: () => void;
  setLastItemActive: () => void;
  toggleMenu: () => void;
  unregisterItem: (id: string) => void;
};

export const agdsDropdownMenuContextKey: InjectionKey<AgdsDropdownMenuContext> = Symbol('AgdsDropdownMenuContext');

export function useAgdsDropdownMenuContext(componentName: string) {
  const context = inject(agdsDropdownMenuContextKey);

  if (!context) {
    throw new Error(`${componentName} must be used inside AgdsDropdownMenu.`);
  }

  return context;
}

