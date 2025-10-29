import { Ionicons } from '@expo/vector-icons';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Link } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { productsTable } from '../db/schema';
import migrations from '../drizzle/migrations';

SplashScreen.preventAutoHideAsync();

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function Index() {
  const { success, error } = useMigrations(db, migrations);
  const [items, setItems] = useState<typeof productsTable.$inferSelect[] | null>(null);

  useEffect(() => {
    if (!success) return;

    (async () => {
      const users = await db.select().from(productsTable);
      setItems(users);
    })();
  }, [success]);

  if (error) {
    return (
      <View>
        <Text>Migration error: {error.message}</Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View>
        <Text>Migration is in progress...</Text>
      </View>
    );
  }

  if (items === null || items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name='list' size={30} color={"#0b0ea3ff"} />
        <Text>No products found.</Text>
        <Link href={"/create"} style={styles.linkButton}>Create a product</Link>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {items.map((item) => (
        <Text key={item.id}>{item.productname}</Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  linkButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#007AFF',
    borderRadius: 5,
  },
})

// App deliverables
//
// crud app / imagepicker / clean UI / github / demo 2-4 min video 
// / README w/ apk, links, wellformatted
//
// npm i react-native-auto-size-text @react-navigation/native @react-navigation/native-stack
