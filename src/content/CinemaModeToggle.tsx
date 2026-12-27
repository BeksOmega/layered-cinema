import { useRef, useState } from 'react';

import { Switch } from '@/components/ui/switch';

const STORAGE_KEY_PREFIX = 'layered-cinema:';

export interface CinemaModeToggleProps {
  videoId?: string;
  cinemaOn?: boolean;
  onToggle?: (checked: boolean) => void;
}

export default function CinemaModeToggle({
  videoId,
  cinemaOn: cinemaOnProp,
  onToggle,
}: CinemaModeToggleProps) {
  const isControlled = cinemaOnProp !== undefined || onToggle !== undefined;
  const [internalCinemaOn, setInternalCinemaOn] = useState(() =>
    isControlled
      ? Boolean(cinemaOnProp)
      : localStorage.getItem(STORAGE_KEY_PREFIX + (videoId ?? '')) === 'on',
  );
  const hadDarkBeforeCinema = useRef(false);

  const cinemaOn = cinemaOnProp ?? internalCinemaOn;

  function handleToggle(checked: boolean) {
    if (isControlled) {
      if (cinemaOnProp === undefined) {
        setInternalCinemaOn(checked);
      }
      onToggle?.(checked);
      return;
    }

    if (checked) {
      localStorage.setItem(STORAGE_KEY_PREFIX + (videoId ?? ''), 'on');
      hadDarkBeforeCinema.current =
        document.documentElement.hasAttribute('dark');
      document.documentElement.setAttribute('dark', '');
    } else {
      localStorage.removeItem(STORAGE_KEY_PREFIX + (videoId ?? ''));
      if (!hadDarkBeforeCinema.current) {
        document.documentElement.removeAttribute('dark');
      }
    }
    document.documentElement.dataset.layeredCinema = checked ? 'on' : 'off';
    setInternalCinemaOn(checked);
  }

  return (
    <div className="flex items-center justify-between pb-4">
      <label
        htmlFor="cinema-mode-switch"
        className="text-[14px] font-medium cursor-pointer select-none"
      >
        Cinema Mode
      </label>
      <Switch
        id="cinema-mode-switch"
        checked={cinemaOn}
        onCheckedChange={handleToggle}
      />
    </div>
  );
}
