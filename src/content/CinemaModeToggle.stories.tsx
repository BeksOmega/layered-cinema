import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import CinemaModeToggle, {
  type CinemaModeToggleProps,
} from './CinemaModeToggle';

const meta = {
  title: 'Content/CinemaModeToggle',
  component: CinemaModeToggle,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'youtube-dark',
      values: [{ name: 'youtube-dark', value: '#0f0f0f' }],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[360px] rounded border border-zinc-800 bg-[#0f0f0f] px-4 pt-4 text-zinc-100">
        <Story />
      </div>
    ),
  ],
  args: {
    onToggle: fn(),
  },
  tags: ['autodocs'],
} satisfies Meta<typeof CinemaModeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledToggle(props: CinemaModeToggleProps) {
  const [cinemaOn, setCinemaOn] = useState(Boolean(props.cinemaOn));

  useEffect(() => {
    setCinemaOn(Boolean(props.cinemaOn));
  }, [props.cinemaOn]);

  return (
    <CinemaModeToggle
      cinemaOn={cinemaOn}
      onToggle={(next) => {
        setCinemaOn(next);
        props.onToggle?.(next);
      }}
    />
  );
}

export const Off: Story = {
  render: (args) => <ControlledToggle {...args} />,
  args: {
    cinemaOn: false,
  },
};

export const On: Story = {
  render: (args) => <ControlledToggle {...args} />,
  args: {
    cinemaOn: true,
  },
};
