import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#40362D',
        tabBarInactiveTintColor: '#998F83',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#DED5C8',
          paddingTop: 8,
          paddingBottom: 8,
          height: 75,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="home-outline"
              size={size}
              color={focused ? '#40362D' : '#998F83'}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="barbell-outline"
              size={size}
              color={focused ? '#40362D' : '#998F83'}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={focused ? '#40362D' : '#998F83'}
            />
          ),
        }}
      />
    </Tabs>
  );
}