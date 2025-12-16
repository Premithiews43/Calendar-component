import type { Meta, StoryObj } from '@storybook/react';
import CalendarView from './CalendarView';
import type { CalendarEvent } from './CalendarView.types';

const sampleEvents: CalendarEvent[] = [
  {
    id: 'evt-1',
    title: 'Team Standup',
    description: 'Daily sync with the team',
    startDate: new Date(2024, 0, 15, 9, 0),
    endDate: new Date(2024, 0, 15, 9, 30),
    color: '#3b82f6',
    category: 'Meeting'
  },
  {
    id: 'evt-2',
    title: 'Design Review',
    description: 'Review new component designs',
    startDate: new Date(2024, 0, 15, 14, 0),
    endDate: new Date(2024, 0, 15, 15, 30),
    color: '#10b981',
    category: 'Design'
  },
  {
    id: 'evt-3',
    title: 'Client Presentation',
    startDate: new Date(2024, 0, 16, 10, 0),
    endDate: new Date(2024, 0, 16, 11, 30),
    color: '#f59e0b',
    category: 'Meeting'
  },
  {
    id: 'evt-4',
    title: 'Development Sprint',
    description: 'Sprint planning and task assignment',
    startDate: new Date(2024, 0, 17, 9, 0),
    endDate: new Date(2024, 0, 17, 17, 0),
    color: '#8b5cf6',
    category: 'Work'
  }
];

const meta: Meta<typeof CalendarView> = {
  title: 'Calendar/CalendarView',
  component: CalendarView
};

export default meta;
type Story = StoryObj<typeof CalendarView>;

export const Default: Story = {
  render: () => <CalendarView events={sampleEvents} initialDate={new Date(2024, 0, 15)} />
};

export const Empty: Story = {
  name: 'Empty State',
  render: () => <CalendarView events={[]} initialDate={new Date(2024, 0, 15)} />
};

export const WeekView: Story = {
  name: 'Week View',
  render: () => <CalendarView events={sampleEvents} initialDate={new Date(2024, 0, 15)} initialView="week" />
};

const manyEvents: CalendarEvent[] = Array.from({ length: 24 }).map((_, i) => {
  const day = (i % 28) + 1;
  const hour = (i % 10) + 8;
  return {
    id: `evt-many-${i}`,
    title: `Event ${i + 1}`,
    startDate: new Date(2024, 0, day, hour, 0),
    endDate: new Date(2024, 0, day, hour + 1, 0),
    color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][i % 4]
  };
});

export const LargeDataset: Story = {
  name: 'With Many Events',
  render: () => <CalendarView events={manyEvents} initialDate={new Date(2024, 0, 15)} />
};

export const Interactive: Story = {
  name: 'Interactive Demo',
  render: () => <CalendarView initialDate={new Date()} />,
  parameters: {
    controls: { expanded: true }
  }
};

export const MobileView: Story = {
  name: 'Mobile View',
  render: () => <CalendarView events={sampleEvents} initialDate={new Date(2024, 0, 15)} />,
  parameters: {
    viewport: {
      defaultViewport: 'iphone6'
    }
  }
};

export const Accessibility: Story = {
  name: 'Accessibility (Keyboard)',
  render: () => <CalendarView events={sampleEvents} initialDate={new Date(2024, 0, 15)} />,
  parameters: {
    a11y: { disable: false }
  }
};
