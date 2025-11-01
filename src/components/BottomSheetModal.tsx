import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
  FlatList,
} from 'react-native';
import { useTheme } from '@/theme';

const { height } = Dimensions.get('window');

type Language = {
  code: string;
  label: string;
};

const languages: Language[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
];

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (language: Language) => void;
};

const BottomSheetModal: React.FC<Props> = ({ visible, onClose, onSubmit }) => {
  const { theme } = useTheme();
  const [selectedLang, setSelectedLang] = useState<Language | null>(null);
  const slideAnim = useState(new Animated.Value(height))[0];

  React.useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const renderItem = ({ item }: { item: Language }) => (
    <TouchableOpacity
      style={[
        styles.languageOption,
        selectedLang?.code === item.code && styles.selectedOption,
      ]}
      onPress={() => setSelectedLang(item)}
    >
      <Text style={styles.languageText}>{item.label}</Text>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    sheetContainer: {
      position: 'absolute',
      bottom: 0,
      width: '100%',
      backgroundColor: theme.colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 20,
      maxHeight: '60%',
    },
    handle: {
      width: 40,
      height: 5,
      backgroundColor: theme.colors.border,
      borderRadius: 10,
      alignSelf: 'center',
      marginBottom: 10,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 15,
      textAlign: 'center',
      color: theme.colors.text,
    },
    languageOption: {
      padding: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      marginBottom: 10,
      backgroundColor: theme.colors.surface,
    },
    selectedOption: {
      backgroundColor: theme.colors.primary + '20',
      borderColor: theme.colors.primary,
    },
    languageText: {
      fontSize: 16,
      color: theme.colors.text,
    },
    submitButton: {
      backgroundColor: theme.colors.primary,
      paddingVertical: 14,
      borderRadius: 10,
      marginTop: 10,
    },
    submitText: {
      color: theme.colors.background,
      textAlign: 'center',
      fontWeight: '600',
      fontSize: 16,
    },
  });

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.sheetContainer,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.handle} />
        <Text style={styles.title}>Select Language</Text>
        <FlatList
          data={languages}
          keyExtractor={(item) => item.code}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
        <TouchableOpacity
          style={[
            styles.submitButton,
            !selectedLang && { backgroundColor: theme.colors.border },
          ]}
          disabled={!selectedLang}
          onPress={() => {
            if (selectedLang) {
              onSubmit(selectedLang);
              onClose();
            }
          }}
        >
          <Text style={styles.submitText}>Submit</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

export default BottomSheetModal;