import ImageViewer from '@/components/ImageViewer';
import { productsTable } from '@/db/schema';
import migrations from '@/drizzle/migrations';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as ImagePicker from 'expo-image-picker';
import { Link, router, useLocalSearchParams } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SQLite from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

SplashScreen.preventAutoHideAsync();

const expo = SQLite.openDatabaseSync('db.db');

const db = drizzle(expo);

export default function Edit() {
    const { id } = useLocalSearchParams(); // Get the product ID from the URL params
    const { success, error } = useMigrations(db, migrations);
    const [productName, setProductName] = useState("");
    const [productQuantity, setProductQuantity] = useState(0);
    const [productPrice, setProductPrice] = useState(0);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    useEffect(() => {
        if (!success) return;

        (async () => {
            try{
                const [product] = await db
                    .select()
                    .from(productsTable)
                    .where(eq(productsTable.id, Number(id)));

                if (product) {
                    setProductName(product.productname);
                    setProductPrice(product.price);
                    setProductQuantity(product.quantity);
                    setSelectedImage(product.productimage);
                } else {
                    Alert.alert("Error", "Product not found.");
                    router.push('/'); // Redirect to home if product not found
                }
            } catch (err) {
                console.error("Error fetching product:", err);
                Alert.alert("Error", "Failed to fetch product details.");
            }
        })();
    }, [success, id]);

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

    const editProduct = async () => {
        if (!productName || !productPrice || !productQuantity || !selectedImage) {
            Alert.alert("Error", "Please fill in all fields and select an image.");
            return;
        }

        try {
            await db.update(productsTable).set({
                productname: productName,
                price: productPrice,
                quantity: productQuantity,
                productimage: selectedImage,
            }).where(eq(productsTable.id, Number(id)));

            Alert.alert("Success", "Product edited successfully!");
            router.push(`/product/${id}`);
        } catch (err) {
            console.error("Error editing product:", err);
            Alert.alert("Error", "Failed to edit product.");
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

        <Button title="Save Changes" onPress={editProduct} />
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