import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as ImagePicker from 'expo-image-picker';
import { Link } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import ImageViewer from '../components/ImageViewer';
import { productsTable } from '../db/schema';
import migrations from '../drizzle/migrations';

SplashScreen.preventAutoHideAsync();

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function Create() {
  const { success, error } = useMigrations(db, migrations);
  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState(0);
  const [productPrice, setProductPrice] = useState(0);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

    useEffect(() => {
        if (!success) {
            console.log("Database migrations are still in progress...");
        }
    }, [success]);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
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
            await db.insert(productsTable).values([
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
        } catch (err) {
            console.error("Error creating product:", err);
            Alert.alert("Error", "Failed to create product.");
        }
    };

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