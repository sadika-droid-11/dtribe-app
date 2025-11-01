import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { Toast as ToastType, toastManager } from '@/utils/toast';

interface ToastProps {
  toast: ToastType;
  onDismiss: () => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  
  // Pre-compute toast styles to prevent recalculations during render
  const toastStyle = useMemo(() => {
    let backgroundColor: string;
    let iconName: keyof typeof Ionicons.glyphMap;
    
    switch (toast.type) {
      case 'success':
        backgroundColor = theme.colors.success || '#27ae60';
        iconName = 'checkmark-circle';
        break;
      case 'error':
        backgroundColor = theme.colors.error || '#e74c3c';
        iconName = 'alert-circle';
        break;
      case 'warning':
        backgroundColor = theme.colors.warning || '#f39c12';
        iconName = 'warning';
        break;
      case 'info':
      default:
        backgroundColor = theme.colors.primary || '#3498db';
        iconName = 'information-circle';
        break;
    }
    
    return {
      style: { backgroundColor } as ViewStyle,
      iconName,
    };
  }, [toast.type, theme.colors]);

  // Handle animation lifecycle
  useEffect(() => {
    const animationSequence = Animated.sequence([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(toast.duration || 3000),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]);
    
    // Track mount state to prevent updates after unmount
    let isMounted = true;
    animationSequence.start(() => {
      if (isMounted) {
        onDismiss();
      }
    });
    
    return () => {
      isMounted = false;
      animationSequence.stop();
    };
  }, [opacity, toast.duration, onDismiss]);

  return (
    <Animated.View
      style={[
        styles.container,
        toastStyle.style,
        { opacity },
        { shadowColor: "#000000" }, // Use direct value for shadow
      ]}
    >
      <View style={styles.iconContainer}>
        <Ionicons name={toastStyle.iconName} size={20} color="#FFFFFF" />
      </View>
      <Text style={styles.message}>{toast.message}</Text>
      <TouchableOpacity style={styles.closeButton} onPress={onDismiss}>
        <Ionicons name="close" size={16} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  useEffect(() => {
    // Subscribe to toast updates
    const unsubscribe = toastManager.subscribe(updatedToasts => {
      setToasts(updatedToasts);
    });
    
    // Cleanup subscription on unmount
    return unsubscribe;
  }, []);

  return (
    <View style={styles.toastContainer}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onDismiss={() => toastManager.removeToast(toast.id)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    maxWidth: '90%',
  },
  iconContainer: {
    marginRight: 12,
  },
  message: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    marginLeft: 12,
  },
});

export default ToastContainer;
