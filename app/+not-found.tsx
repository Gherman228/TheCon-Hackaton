// app/+not-found.tsx
import { Stack } from 'expo-router';
import { Text } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      {/* 🛑 FIX: Use the 'options' prop to set the title */}
      <Stack.Screen options={{ title: "Oops!" }} />
      
      <Text style={{ textAlign: 'center', marginTop: 50 }}>
        404 - Pagina nu a fost găsită.
      </Text>
    </>
  );
}