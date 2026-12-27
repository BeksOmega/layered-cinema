import type { Meta, StoryObj } from '@storybook/react';
import { fn } from '@storybook/test';
import { useEffect, useState } from 'react';
import { TEST_FILM, TEST_FILM_DURATION } from '@/stories/testFilm';
import { FilmTimelines, type FilmTimelinesProps } from './App';

const meta = {
  title: 'Content/FilmTimelines',
  component: FilmTimelines,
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
  },
  tags: ['autodocs'],
} satisfies Meta<typeof FilmTimelines>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveTimelines(props: FilmTimelinesProps) {
  const [currentTime, setCurrentTime] = useState(props.currentTime);

  useEffect(() => {
    setCurrentTime(props.currentTime);
  }, [props.currentTime]);

  return (
    <FilmTimelines
      {...props}
      currentTime={currentTime}
      onSeek={(time) => {
        setCurrentTime(time);
        props.onSeek(time);
      }}
    />
  );
}

export const DefaultTagStrips: Story = {
  render: (args) => <InteractiveTimelines {...args} />,
  args: {
    film: TEST_FILM,
    currentTime: 1850,
    duration: TEST_FILM_DURATION,
  },
};

export const FallbackSingleStrip: Story = {
  render: (args) => <InteractiveTimelines {...args} />,
  args: {
    film: { ...TEST_FILM, defaultTimelineTags: [] },
    currentTime: 1200,
    duration: TEST_FILM_DURATION,
  },
};
