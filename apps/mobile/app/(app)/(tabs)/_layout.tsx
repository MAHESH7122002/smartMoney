import React from 'react';
import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { ComponentProps } from 'react';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

/**
 * Tab bar icon component with active/inactive states.
 * Active state shows a pale green pill behind the icon per Artha design system.
 */
function TabBarIcon({
  name,
  focused,
}: {
  name: IoniconsName;
  focused: boolean;
}): React.JSX.Element {
  return (
    <View
      className={`items-center justify-center rounded-pill ${
        focused ? 'bg-savings-green-pale px-space-4 py-space-1' : ''
      }`}
    >
      <Ionicons
        name={name}
        size={24}
        color={focused ? '#00A86B' : '#64748B'}
      />
    </View>
  );
}

/**
 * Bottom tab navigator layout — 5 tabs styled per Artha design system.
 *
 * Tab bar:
 * - Background: Canvas White (#FFFFFF)
 * - Top border: 1px Surface Border (#E2E8F0)
 * - Active: Savings Green icon + label with pale green pill
 * - Inactive: Icon Secondary + Text Tertiary
 * - Height: 64dp + safe area
 */
export default function TabsLayout(): React.JSX.Element {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E2E8F0',
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: '#00A86B',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: {
          fontFamily: 'PlusJakartaSans-Medium',
          fontSize: 11,
          letterSpacing: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? 'home' : 'home-outline'}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: 'Transactions',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? 'receipt' : 'receipt-outline'}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'Insights',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? 'bulb' : 'bulb-outline'}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: 'Budget',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? 'pie-chart' : 'pie-chart-outline'}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabBarIcon
              name={focused ? 'person' : 'person-outline'}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}
