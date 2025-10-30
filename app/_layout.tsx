import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { Stack } from 'expo-router';
import { SQLiteProvider, openDatabaseSync } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { ActivityIndicator } from 'react-native';
import 'react-native-reanimated';

export const DATABASE_NAME = 'products';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const expo = openDatabaseSync(DATABASE_NAME);
  const db = drizzle(expo);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Suspense fallback={<ActivityIndicator size={'large'} />}>
        <SQLiteProvider
          databaseName={DATABASE_NAME}
          options={{enableChangeListener: true}}
          useSuspense
        >
          <Stack>
            <Stack.Screen name="index" options={{ title: 'Products' }} />
            <Stack.Screen name="create" options={{ title: "Create Product" }} />
          </Stack>
        </SQLiteProvider>
      </Suspense>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
