import ImageViewer from '@/components/ImageViewer';
import * as schema from '@/db/schema';
import { productsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { drizzle, useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as ImagePicker from 'expo-image-picker';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export default function Edit() {
    const { id } = useLocalSearchParams(); // Get the product ID from the URL params
    const db = useSQLiteContext();
    const drizzleDb = drizzle(db, { schema });    
    const [productName, setProductName] = useState("");
    const [productQuantity, setProductQuantity] = useState(0);
    const [productPrice, setProductPrice] = useState(0);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    useEffect(() => {
        
        const load = async () => {
            try{
                const { data } = useLiveQuery(
                    drizzleDb.query.productsTable.findFirst({
                        where: eq(productsTable.id, Number(id))
                    })
                );
                if (data) {
                    setProductName(data.productname);
                    setProductPrice(data.price);
                    setProductQuantity(data.quantity);
                    setSelectedImage(data.productimage);
                } else {
                    Alert.alert("Error", "Product not found.");
                    router.push('/'); // Redirect to home if product not found
                }
            } catch (err) {
                console.error("Error fetching product:", err);
                Alert.alert("Error", "Failed to fetch product details.");
            }
        }
        load();
    }, [id]);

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

    const editProduct = async () => {
        if (!productName || !productPrice || !productQuantity || !selectedImage) {
            Alert.alert("Error", "Please fill in all fields and select an image.");
            return;
        }

        try {
            await drizzleDb.update(productsTable).set({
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