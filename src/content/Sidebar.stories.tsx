import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import { TEST_FILM } from '@/stories/testFilm';
import Sidebar, { defaultArtifactsFor, type SidebarProps } from './Sidebar';

const meta = {
  title: 'Content/Sidebar',
  component: Sidebar,
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'youtube-dark',
      values: [{ name: 'youtube-dark', value: '#0f0f0f' }],
    },
  },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-[#0f0f0f] p-6 text-zinc-100">
        <div className="w-[380px]">
          <Story />
        </div>
      </div>
    ),
  ],
  args: {
    onToggleCinema: fn(),
    onTimestampClick: fn(),
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledSidebar(props: SidebarProps) {
  const [cinemaOn, setCinemaOn] = useState(Boolean(props.cinemaOn));

  useEffect(() => {
    setCinemaOn(Boolean(props.cinemaOn));
  }, [props.cinemaOn]);

  return (
    <Sidebar
      {...props}
      cinemaOn={cinemaOn}
      onToggleCinema={(next) => {
        setCinemaOn(next);
        props.onToggleCinema?.(next);
      }}
    />
  );
}

export const CinemaOff: Story = {
  render: (args) => <ControlledSidebar {...args} />,
  args: {
    cinemaOn: false,
    film: TEST_FILM,
  },
};

export const DefaultArtifacts: Story = {
  render: (args) => <ControlledSidebar {...args} />,
  args: {
    cinemaOn: true,
    film: TEST_FILM,
    artifacts: defaultArtifactsFor(TEST_FILM),
  },
};

export const MultipleExpandedArtifacts: Story = {
  render: (args) => <ControlledSidebar {...args} />,
  args: {
    cinemaOn: true,
    film: TEST_FILM,
    artifacts: TEST_FILM.artifacts,
  },
};
