import { FontAwesome } from '@expo/vector-icons';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Image } from 'expo-image';
import { Link, router, useLocalSearchParams } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { productsTable } from '../../db/schema';
import migrations from '../../drizzle/migrations';

SplashScreen.preventAutoHideAsync();

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function Create() {
  const { id } = useLocalSearchParams()
  const { success, error } = useMigrations(db, migrations);
  const [item, setItem] = useState<typeof productsTable.$inferSelect | null>(null);

    const deleteProduct = async () => {
        try {
            await db.delete(productsTable).where(eq(productsTable.id, Number(id)));
            Alert.alert("Success", "Product deleted successfully!");
            router.push('/'); // Redirect to home after deletion
        } catch (err) {
            console.error("Error deleting product:", err);
            Alert.alert("Error", "Failed to delete product.");
        }
    }

  useEffect(() => {
    if (!success) return;

    (async () => {
        try{
            const [product] = await db
                .select()
                .from(productsTable)
                .where(eq(productsTable.id, Number(id)));
                setItem(product);
        } catch (err) {
            console.error("Error fetching product:", err);
        }
    })();
  }, [success, id]);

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

  if (!item) {
    return (
      <View style={styles.emptyContainer}>
        <FontAwesome name='list' size={30} color={"#0b0ea3ff"} />
        <Text>Product not found.</Text>
        <Link href={"/"} style={styles.linkButton}>Go back</Link>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
        <View>
            <Image source={item.productimage} style={styles.productImage} />
            <Text style={{ fontSize: 40, fontWeight: 'bold' }}>{item.productname}</Text>
            <Text style={{ fontSize: 32, fontWeight: 'bold' }}>${item.price}</Text>
            <Text style={{ fontWeight: 'bold' }}>Quantity: {item.quantity}</Text>
        </View>
        <View>
            <Button title='Edit' onPress={() => router.push(`/product/edit/${item.id}`)} {...styles.tabButton} />
            <Button title='Delete' onPress={() => deleteProduct} {...styles.tabButton} />
        </View>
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
  productImage: {
    resizeMode: 'contain',
    height: 300,
    width: "100%",
  },
  tabContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-around',
    backgroundColor: '#f8f8f8',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  tabButton: {
    backgroundColor: '#007AFF',
    borderRadius: 5,
  }
})