import React from 'react';
import { View } from 'react-native';
import type { Meta, StoryObj } from '@storybook/react-native';
import { HideControlsButton } from './HideControlsButton';

const meta = {
  title: 'HideControlsButton',
  component: HideControlsButton,
  decorators: [
    (Story: React.ComponentType) => (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#444' }}
      >
        <Story />
      </View>
    ),
  ],
  args: {
    label: 'Hide buttons',
    onPress: () => {},
  },
} satisfies Meta<typeof HideControlsButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The crossed eye. */
export const Default: Story = {};
