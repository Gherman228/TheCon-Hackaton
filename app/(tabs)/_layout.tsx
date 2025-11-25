import { Tabs } from 'expo-router';
import { Compass, Heart, MessageCircle, User } from 'lucide-react-native';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Ascundem header-ul standard (îl ai tu custom în pagini)
        tabBarActiveTintColor: '#0d9488', // Culoarea Teal când e activ
        tabBarInactiveTintColor: '#94a3b8', // Culoarea gri când e inactiv
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0',
          elevation: 10, // Umbră pe Android
          shadowColor: '#000', // Umbră pe iOS
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="explore" // Se leagă automat de explore.tsx
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <Compass size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="favorites" // Se leagă automat de favorites.tsx
        options={{
          title: 'Favorite',
          tabBarIcon: ({ color }) => <Heart size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="chatbot" // Se leagă automat de chatbot.tsx
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ color }) => <MessageCircle size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile" // Se leagă automat de profile.tsx
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}