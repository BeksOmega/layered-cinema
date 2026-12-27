import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import { TEST_FILM, TEST_FILM_DURATION } from '@/stories/testFilm';
import App, { type AppProps } from './App';

const meta = {
  title: 'Content/App',
  component: App,
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'youtube-dark',
      values: [{ name: 'youtube-dark', value: '#0f0f0f' }],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-4xl rounded border border-zinc-800 bg-[#0f0f0f] py-6 text-zinc-100">
        <Story />
      </div>
    ),
  ],
  args: {
    onSeek: fn(),
    onArtifactSelect: fn(),
    inline: true,
  },
  tags: ['autodocs'],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

function ControlledApp(props: AppProps) {
  const [currentTime, setCurrentTime] = useState(props.currentTime ?? 0);

  useEffect(() => {
    setCurrentTime(props.currentTime ?? 0);
  }, [props.currentTime]);

  return (
    <App
      {...props}
      currentTime={currentTime}
      onSeek={(time) => {
        setCurrentTime(time);
        props.onSeek?.(time);
      }}
    />
  );
}

export const DefaultTagStrips: Story = {
  render: (args) => <ControlledApp {...args} />,
  args: {
    cinemaOn: true,
    film: TEST_FILM,
    currentTime: 1850,
    duration: TEST_FILM_DURATION,
    inline: true,
  },
};

export const FallbackSingleStrip: Story = {
  render: (args) => <ControlledApp {...args} />,
  args: {
    cinemaOn: true,
    film: { ...TEST_FILM, defaultTimelineTags: [] },
    currentTime: 1200,
    duration: TEST_FILM_DURATION,
    inline: true,
  },
};

export const HiddenWhenOff: Story = {
  render: (args) => (
    <div className="px-6">
      <p className="text-xs text-zinc-500">
        App renders nothing when Cinema Mode is off.
      </p>
      <ControlledApp {...args} />
    </div>
  ),
  args: {
    cinemaOn: false,
    film: TEST_FILM,
    currentTime: 0,
    duration: TEST_FILM_DURATION,
    inline: true,
  },
};
