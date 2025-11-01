import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    Alert,
    Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme';
import { ResponsiveIcon } from './ResponsiveIcon';
import { BottomSheet } from './BottomSheet';
import { Typography } from './Typography';
import { MenuListItem } from './MenuListItem';
import { Button } from './Button';

interface PictureUploaderProps {
    value: string | null;
    onChange: (uri: string | null) => void;
    size?: number;
}

export const PictureUploader: React.FC<PictureUploaderProps> = ({
    value,
    onChange,
    size = 120,
}) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [showImagePickerSheet, setShowImagePickerSheet] = useState(false);

    const styles = StyleSheet.create({
        container: {
            alignItems: 'center',
            marginBottom: theme.spacing.lg,
        },
        imageContainer: {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: theme.colors.surface,
            borderWidth: 2,
            borderColor: theme.colors.border,
            borderStyle: 'dashed',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: value ? 'visible' : 'hidden',
        },
        image: {
            width: size,
            height: size,
            borderRadius: size / 2,
        },
        placeholder: {
            alignItems: 'center',
        },
        placeholderText: {
            marginTop: theme.spacing.xs,
            textAlign: 'center',
        },
        editButton: {
            position: 'absolute',
            bottom: 0,
            right: 0,
            backgroundColor: theme.colors.primary,
            width: 32,
            height: 32,
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 2,
            borderColor: theme.colors.background,
        },
        uploadText: {
            color: theme.colors.primary,
            marginTop: theme.spacing.sm,
            textAlign: 'center',
        },
        bottomSheetContent: {
            paddingBottom: theme.spacing.xl,
        },
        optionButton: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: theme.spacing.lg,
            paddingHorizontal: theme.spacing.lg,
            backgroundColor: theme.colors.surface,
            borderRadius: theme.borderRadius.md,
            marginBottom: theme.spacing.md,
            borderWidth: 1,
            borderColor: theme.colors.border,
        },
        optionIcon: {
            marginRight: theme.spacing.md,
        },
        optionText: {
            flex: 1,
        },
        cancelButton: {
            paddingVertical: theme.spacing.lg,
            paddingHorizontal: theme.spacing.lg,
            backgroundColor: theme.colors.error,
            borderRadius: theme.borderRadius.md,
            alignItems: 'center',
            marginTop: theme.spacing.md,
        },
        bottomSheetActions: {
            padding: theme.spacing.lg,
        }

    });

    const requestCameraPermissions = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                t('auth.pictureUploader.cameraPermissionTitle') || 'Camera Permission',
                t('auth.pictureUploader.cameraPermissionMessage') || 'We need your permission to access the camera',
                [
                    {
                        text: t('auth.pictureUploader.denyPermission') || 'Don\'t Allow',
                        style: 'cancel',
                    },
                    {
                        text: t('auth.pictureUploader.allowPermission') || 'Allow',
                        onPress: () => ImagePicker.requestCameraPermissionsAsync(),
                    },
                ]
            );
            return false;
        }
        return true;
    };

    const requestLibraryPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                t('auth.pictureUploader.libraryPermissionTitle') || 'Library Permission',
                t('auth.pictureUploader.libraryPermissionMessage') || 'We need your permission to access your photo library',
                [
                    {
                        text: t('auth.pictureUploader.denyPermission') || 'Don\'t Allow',
                        style: 'cancel',
                    },
                    {
                        text: t('auth.pictureUploader.allowPermission') || 'Allow',
                        onPress: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
                    },
                ]
            );
            return false;
        }
        return true;
    };

    const showImagePicker = () => {
        setShowImagePickerSheet(true);
    };

    const takePhoto = async () => {
        setShowImagePickerSheet(false);
        const hasPermission = await requestCameraPermissions();
        if (!hasPermission) return;

        setLoading(true);
        try {
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                onChange(result.assets[0].uri);
            }
        } catch (error) {
            Alert.alert(
                t('common.error') || 'Error',
                'Failed to take photo. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const pickFromLibrary = async () => {
        setShowImagePickerSheet(false);
        const hasPermission = await requestLibraryPermissions();
        if (!hasPermission) return;

        setLoading(true);
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                onChange(result.assets[0].uri);
            }
        } catch (error) {
            Alert.alert(
                t('common.error') || 'Error',
                'Failed to pick image. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const removeImage = () => {
        Alert.alert(
            t('auth.pictureUploader.removeImage') || 'Remove Image',
            t('auth.pictureUploader.confirmRemove') || 'Are you sure you want to remove this image?',
            [
                {
                    text: t('common.cancel') || 'Cancel',
                    style: 'cancel'
                },
                {
                    text: t('auth.pictureUploader.remove') || 'Remove',
                    style: 'destructive',
                    onPress: () => onChange(null)
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.imageContainer}
                onPress={value ? removeImage : showImagePicker}
                disabled={loading}
            >
                {value ? (
                    <>
                        <Image source={{ uri: value }} style={styles.image} />
                        <TouchableOpacity style={styles.editButton} onPress={showImagePicker}>
                            <ResponsiveIcon name="camera" size={16} color="#000000" />
                        </TouchableOpacity>
                    </>
                ) : (
                    <View style={styles.placeholder}>
                        <ResponsiveIcon
                            name="camera"
                            size={32}
                            color={theme.colors.textSecondary}
                        />
                        <Typography
                            variant="caption"
                            style={styles.placeholderText}
                        >
                            {loading
                                ? (t('auth.pictureUploader.loading') || 'Loading...')
                                : (t('auth.pictureUploader.addPhoto') || 'Add Photo')
                            }
                        </Typography>
                    </View>
                )}
            </TouchableOpacity>

            {!value && (
                <TouchableOpacity onPress={showImagePicker} disabled={loading}>
                    <Typography
                        variant="bodyMedium"
                        style={styles.uploadText}
                    >
                        {loading
                            ? (t('auth.pictureUploader.loading') || 'Loading...')
                            : (t('auth.pictureUploader.uploadProfilePicture') || 'Upload Profile Picture')
                        }
                    </Typography>
                </TouchableOpacity>
            )}

            <BottomSheet
                isVisible={showImagePickerSheet}
                onClose={() => setShowImagePickerSheet(false)}
                height={200}
                enableSwipeDown={true}
            >
                <View style={styles.bottomSheetContent}>
                    <MenuListItem
                        icon="camera"
                        title={t('auth.pictureUploader.takePhoto') || 'Take Photo'}
                        description={t('auth.pictureUploader.takePhotoDescription') || 'Use your camera to capture a new image'}
                        onPress={takePhoto}
                    />

                    <MenuListItem
                        icon="images"
                        title={t('auth.pictureUploader.chooseFromLibrary') || 'Choose from Library'}
                        description={t('auth.pictureUploader.chooseFromLibraryDescription') || 'Pick an existing photo from your device'}
                        onPress={pickFromLibrary}
                    />
                </View>
            </BottomSheet>
        </View>
    );
};
