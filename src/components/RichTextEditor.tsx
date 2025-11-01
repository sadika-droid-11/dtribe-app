import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  TextInput,
  Platform,
} from 'react-native';
import { useTheme } from '@/theme';
import { Ionicons } from '@expo/vector-icons';

interface RichTextEditorProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  maxLength?: number;
  style?: any;
  minHeight?: number;
}

interface FormatButton {
  id: string;
  label: string;
  icon?: string;
  tag: string;
  style?: any;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChangeText,
  placeholder,
  maxLength,
  style,
  minHeight = 120,
}) => {
  const { theme } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const [selectionStart, setSelectionStart] = useState(0);
  const [selectionEnd, setSelectionEnd] = useState(0);

  const styles = StyleSheet.create({
    container: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surface,
    },
    toolbar: {
      flexDirection: 'row',
      padding: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexWrap: 'wrap',
    },
    formatButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginRight: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      borderRadius: theme.borderRadius.sm,
      backgroundColor: theme.colors.background,
      flexDirection: 'row',
      alignItems: 'center',
    },
    formatButtonText: {
      fontSize: theme.typography.fontSizes.sm,
      color: theme.colors.text,
      fontWeight: theme.typography.fontWeights.medium as any,
    },
    editor: {
      padding: theme.spacing.md,
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
      textAlignVertical: 'top',
    },
    preview: {
      padding: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    previewText: {
      fontSize: theme.typography.fontSizes.md,
      color: theme.colors.text,
    },
    icon: {
      marginRight: theme.spacing.xs,
    },
  });

  const formatButtons: FormatButton[] = [
    {
      id: 'bold',
      label: 'B',
      tag: 'b',
      style: { fontWeight: 'bold' },
    },
    {
      id: 'italic',
      label: 'I',
      tag: 'i',
      style: { fontStyle: 'italic' },
    },
    {
      id: 'underline',
      label: 'U',
      tag: 'u',
      style: { textDecorationLine: 'underline' },
    },
    {
      id: 'link',
      label: 'Link',
      icon: 'link-outline',
      tag: 'a',
    },
    {
      id: 'bullet',
      label: 'List',
      icon: 'list-outline',
      tag: 'li',
    },
  ];

  const handleSelection = (event: any) => {
    setSelectionStart(event.nativeEvent.selection.start);
    setSelectionEnd(event.nativeEvent.selection.end);
  };

  const insertTag = (tag: string) => {
    if (!inputRef.current) return;

    const openTag = `<${tag}>`;
    const closeTag = `</${tag}>`;
    
    // Get the selected text
    const selectedText = value.substring(selectionStart, selectionEnd);
    
    // Create the new text with the tags
    const newText = 
      value.substring(0, selectionStart) + 
      openTag + 
      selectedText + 
      closeTag + 
      value.substring(selectionEnd);
    
    onChangeText(newText);
    
    // Focus the input after a brief delay to allow the state to update
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        
        // Calculate the new cursor position (after the closing tag)
        const newCursorPosition = selectionStart + openTag.length + selectedText.length + closeTag.length;
        
        // Set the selection range to put the cursor at the new position
        if (Platform.OS === 'ios') {
          inputRef.current.setNativeProps({
            selection: {
              start: newCursorPosition,
              end: newCursorPosition,
            },
          });
        }
      }
    }, 100);
  };

  const renderPreview = () => {
    let previewText = value;
    
    // Replace HTML tags with styling
    previewText = previewText
      .replace(/<b>(.*?)<\/b>/g, '**$1**')
      .replace(/<i>(.*?)<\/i>/g, '_$1_')
      .replace(/<u>(.*?)<\/u>/g, '__$1__')
      .replace(/<a>(.*?)<\/a>/g, '[$1]')
      .replace(/<li>(.*?)<\/li>/g, '• $1');
    
    return previewText;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.toolbar}>
        {formatButtons.map((button) => (
          <TouchableOpacity
            key={button.id}
            style={styles.formatButton}
            onPress={() => insertTag(button.tag)}
          >
            {button.icon ? (
              <Ionicons
                name={button.icon as any}
                size={16}
                color={theme.colors.text}
                style={styles.icon}
              />
            ) : null}
            <Text style={[styles.formatButtonText, button.style]}>
              {button.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <TextInput
        ref={inputRef}
        style={[styles.editor, { minHeight }]}
        value={value}
        onChangeText={onChangeText}
        multiline
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        maxLength={maxLength}
        onSelectionChange={handleSelection}
      />
    </View>
  );
};
