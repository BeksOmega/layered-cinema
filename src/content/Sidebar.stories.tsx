import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import { TEST_FILM } from '@/stories/testFilm';
import {
  defaultArtifactsFor,
  SidebarView,
  type SidebarViewProps,
} from './Sidebar';

const meta = {
  title: 'Content/Sidebar',
  component: SidebarView,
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
} satisfies Meta<typeof SidebarView>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveSidebar(props: SidebarViewProps) {
  const [cinemaOn, setCinemaOn] = useState(props.cinemaOn);

  useEffect(() => {
    setCinemaOn(props.cinemaOn);
  }, [props.cinemaOn]);

  return (
    <SidebarView
      {...props}
      cinemaOn={cinemaOn}
      onToggleCinema={(next) => {
        setCinemaOn(next);
        props.onToggleCinema(next);
      }}
    />
  );
}

export const CinemaOff: Story = {
  render: (args) => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: false,
    artifacts: defaultArtifactsFor(TEST_FILM),
  },
};

export const DefaultArtifacts: Story = {
  render: (args) => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: true,
    artifacts: defaultArtifactsFor(TEST_FILM),
  },
};

export const MultipleExpandedArtifacts: Story = {
  render: (args) => <InteractiveSidebar {...args} />,
  args: {
    cinemaOn: true,
    artifacts: TEST_FILM.artifacts,
  },
};
