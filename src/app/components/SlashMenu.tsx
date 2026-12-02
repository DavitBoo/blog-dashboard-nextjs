import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Editor } from '@tiptap/react';
import type { SlashBridge, SlashProps } from './SlashExtension';
import type { EditorPicker } from './EditorPickers';

const MENU_GAP = 6;

type SlashMenuProps = {
  editor: Editor;
  bridge: SlashBridge;
  openPicker: (picker: EditorPicker) => void;
};

type SlashMenuState = { props: SlashProps; index: number };

// Conecta el menú con el editor. Escape lo cierra hasta que se escriba otra "/".
const useSlashMenu = ({ editor, bridge, openPicker }: SlashMenuProps) => {
  const [menu, setMenu] = useState<SlashMenuState | null>(null);
  const current = useRef<SlashMenuState | null>(null);
  const dismissed = useRef(false);

  const update = (next: SlashMenuState | null) => {
    current.current = next;
    setMenu(next);
  };

  useEffect(() => {
    const dismiss = () => {
      dismissed.current = true;
      update(null);
    };

    const handleKey = (key: string) => {
      const active = current.current;
      if (!active) return false;
      const { props, index } = active;
      const count = props.items.length;

      if (key === 'ArrowDown') update({ props, index: (index + 1) % count });
      else if (key === 'ArrowUp') update({ props, index: (index - 1 + count) % count });
      else if (key === 'Enter') props.command(props.items[index]);
      else if (key === 'Escape') dismiss();
      else return false;
      return true;
    };

    bridge.show = (props) => {
      const isVisible = props.items.length > 0 && !dismissed.current;
      update(isVisible ? { props, index: 0 } : null);
    };
    bridge.hide = () => {
      dismissed.current = false;
      update(null);
    };
    bridge.onKeyDown = (event) => !event.isComposing && handleKey(event.key);
    bridge.run = (item) => item.run(editor, openPicker);

    editor.on('blur', dismiss);
    return () => {
      editor.off('blur', dismiss);
    };
  }, [editor, bridge, openPicker]);

  return { menu, setIndex: (index: number) => menu && update({ ...menu, index }) };
};

// Debajo de la "/" o, si no cabe, encima. Sigue al texto al hacer scroll.
const usePosition = (menu: SlashMenuState | null) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!menu) return;

    const place = () => {
      const rect = menu.props.clientRect?.();
      const element = ref.current;
      if (!rect || !element) return;
      const { offsetHeight: height, offsetWidth: width } = element;
      const fitsBelow = rect.bottom + MENU_GAP + height <= window.innerHeight;
      const top = fitsBelow ? rect.bottom + MENU_GAP : rect.top - MENU_GAP - height;
      const left = Math.min(rect.left, window.innerWidth - width - MENU_GAP);
      element.style.top = `${Math.max(MENU_GAP, top)}px`;
      element.style.left = `${Math.max(MENU_GAP, left)}px`;
    };

    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [menu]);

  return ref;
};

const SlashMenu = (props: SlashMenuProps) => {
  const { menu, setIndex } = useSlashMenu(props);
  const ref = usePosition(menu);
  const selected = menu?.index;

  useEffect(() => {
    ref.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [ref, selected]);

  if (!menu) return null;

  return createPortal(
    // Sin preventDefault, el clic quitaría el foco al editor y cerraría el menú
    <div
      ref={ref}
      className="slash-menu"
      role="listbox"
      aria-label="Insertar bloque"
      onMouseDown={(e) => e.preventDefault()}
    >
      {menu.props.items.map((item, index) => (
        <button
          key={item.title}
          type="button"
          role="option"
          aria-selected={index === menu.index}
          tabIndex={-1}
          onMouseMove={() => index !== menu.index && setIndex(index)}
          onClick={() => menu.props.command(item)}
        >
          {item.icon}
          {item.title}
        </button>
      ))}
    </div>,
    document.body,
  );
};

export default SlashMenu;
