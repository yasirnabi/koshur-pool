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
      <Stack.Screen name="groups-notifications" options={{ title: 'Notifications' }} />
      <Stack.Screen name="group/[id]" options={{ headerLargeTitle: false }} />
      <Stack.Screen name="gmember/[id]" options={{ headerLargeTitle: false }} />
      <Stack.Screen
        name="create-group"
        options={{ presentation: 'formSheet', sheetAllowedDetents: [0.85, 1], sheetGrabberVisible: true }}
      />
      <Stack.Screen
        name="new-post"
        options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5, 1], sheetGrabberVisible: true }}
      />
      <Stack.Screen
        name="report-post"
        options={{ presentation: 'formSheet', sheetAllowedDetents: [0.7, 1], sheetGrabberVisible: true }}
      />
    </Stack>
  );
}
