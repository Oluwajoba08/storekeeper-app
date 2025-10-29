import { Image } from 'expo-image';
import { ImageSourcePropType, StyleSheet } from 'react-native';

type Props = {
    imgSource: ImageSourcePropType;
    selectedImage?: string;
}

export default function ImageViewer({ imgSource, selectedImage }: Props) {
    const imageSource = selectedImage ? { uri: selectedImage } : imgSource;

    return (
        <Image 
            source={imageSource} 
            style={styles.image} 
            contentFit="contain"
        />
    )
}

const styles = StyleSheet.create({
    image: {
        width: 320,  
        height: 440,
        marginTop: 10,
        borderRadius: 10,
    },
});