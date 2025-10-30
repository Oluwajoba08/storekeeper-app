import * as schema from '@/db/schema';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as ImagePicker from 'expo-image-picker';
import { Link, router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import ImageViewer from '../components/ImageViewer';
import { productsTable } from '../db/schema';

export default function Create() {
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db, { schema });
  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState(0);
  const [productPrice, setProductPrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const pickImage = async () => {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setSelectedImage(result.assets[0].uri);
      }
    };

    const createProduct = async () => {
        if (!productName || !productPrice || !productQuantity || !selectedImage) {
            Alert.alert("Error", "Please fill in all fields and select an image.");
            return;
        }

        try {
            await drizzleDb.insert(productsTable).values([
                {
                    productname: productName,
                    price: productPrice,
                    quantity: productQuantity,
                    productimage: selectedImage,
                },
            ]);
            Alert.alert("Success", "Product created successfully!");
            setProductName("");
            setProductPrice(0);
            setProductQuantity(0);
            setSelectedImage(null);
            router.push('/');
        } catch (err) {
            console.error("Error creating product:", err);
            Alert.alert("Error", "Failed to create product.");
        }
    };

  return (
    <ScrollView style={styles.container}>
        <Text style={styles.label}>Product Name</Text>
        <TextInput
        style={styles.input}
        placeholder="Enter product name"
        value={productName}
        onChangeText={setProductName}
        />

        <Text style={styles.label}>Product Quantity</Text>
        <TextInput
        style={styles.input}
        placeholder="Enter product quantity"
        keyboardType="numeric"
        value={productQuantity.toString()}
        onChangeText={(text) => setProductQuantity(Number(text))}
        />

        <Text style={styles.label}>Product Price</Text>
        <TextInput
        style={styles.input}
        placeholder="Enter product price"
        keyboardType="numeric"
        value={productPrice.toString()}
        onChangeText={(text) => setProductPrice(Number(text))}
        />

        <Text style={styles.label}>Product Image</Text>
        <Button title="Pick an Image" onPress={pickImage} />
        {selectedImage && <ImageViewer imgSource={{ uri: selectedImage }} selectedImage={selectedImage} />}

        <Button title="Create Product" onPress={createProduct} />
        <Link href="/" style={styles.linkButton}>
            <Text>Go Back</Text>
        </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginTop: 5,
    marginBottom: 10,
  },
  linkButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#007AFF",
    borderRadius: 5,
    alignItems: "center",
  },
});