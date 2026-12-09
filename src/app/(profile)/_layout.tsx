import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerLargeTitle: true,
        headerTransparent: true,
        headerLargeTitleShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Screen name="profile-notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="member/[id]" options={{ headerLargeTitle: false }} />
      <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal', headerShown: false }} />
    </Stack>
  );
}
