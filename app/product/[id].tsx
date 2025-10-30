import * as schema from '@/db/schema';
import { Product, productsTable } from '@/db/schema';
import { Ionicons } from '@expo/vector-icons';
import { eq } from 'drizzle-orm';
import { drizzle, useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { Image } from 'expo-image';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function Create() {
  const { id } = useLocalSearchParams()
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db, { schema });
  const [product, setProduct] = useState<Product | undefined>(undefined);

    const deleteProduct = async () => {
      try {
        drizzleDb.delete(productsTable).where(eq(productsTable.id, Number(id)))
        Alert.alert("Success", "Product deleted successfully!");
        router.push('/'); 
      } catch (err) {
        console.error("Error deleting product:", err);
        Alert.alert("Error", "Failed to delete product.");
      }
    }

  useEffect(() => {
    const load = async () => {
      const { data } = useLiveQuery(
        drizzleDb.query.productsTable.findFirst({
          where: eq(productsTable.id, Number(id))
        })
      )
      setProduct(data);
    }
    load();
  }, [id]);

  if (!product) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name='list' size={30} color={"#0b0ea3ff"} />
        <Text>Product not found.</Text>
        <Link href={"/"} style={styles.linkButton}>Go back</Link>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View>
        <Image source={product.productimage} style={styles.productImage} />
        <Text style={{ fontSize: 40, fontWeight: 'bold' }}>{product.productname}</Text>
        <Text style={{ fontSize: 32, fontWeight: 'bold' }}>${product.price}</Text>
        <Text style={{ fontWeight: 'bold' }}>Quantity: {product.quantity}</Text>
      </View>
      <View>
        <Button title='Edit' onPress={() => router.push(`/product/edit/${product.id}`)} {...styles.tabButton} />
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