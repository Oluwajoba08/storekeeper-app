import * as schema from '@/db/schema';
import { Product } from '@/db/schema';
import { Ionicons } from '@expo/vector-icons';
import { drizzle, useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { Link } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db, { schema });
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = useLiveQuery(
        drizzleDb.query.productsTable.findMany()
      )
      setProducts(data);
    }
    load();
  }, []);

  if (products === null || products.length === 0) {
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
      {products?.map((product) => (
        <Text key={product.id}>{product.productname}</Text>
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
