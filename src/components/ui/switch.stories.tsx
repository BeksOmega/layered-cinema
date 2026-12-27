import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import { Switch } from './switch';

const meta = {
  title: 'UI/Switch',
  component: Switch,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'youtube-dark',
      values: [{ name: 'youtube-dark', value: '#0f0f0f' }],
    },
  },
  decorators: [
    (Story) => (
      <div className="rounded bg-[#0f0f0f] p-6 text-zinc-100">
        <Story />
      </div>
    ),
  ],
  args: {
    onCheckedChange: fn(),
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledSwitch(props: React.ComponentProps<typeof Switch>) {
  const [checked, setChecked] = useState(Boolean(props.checked));

  useEffect(() => {
    setChecked(Boolean(props.checked));
  }, [props.checked]);

  return (
    <Switch
      {...props}
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        props.onCheckedChange?.(next);
      }}
    />
  );
}

export const Unchecked: Story = {
  render: (args) => <ControlledSwitch {...args} />,
  args: {
    checked: false,
    'aria-label': 'Toggle option',
  },
};

export const Checked: Story = {
  render: (args) => <ControlledSwitch {...args} />,
  args: {
    checked: true,
    'aria-label': 'Toggle option',
  },
};

export const Disabled: Story = {
  args: {
    checked: false,
    disabled: true,
    'aria-label': 'Disabled toggle',
  },
};
