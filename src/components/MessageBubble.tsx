import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface MessageBubbleProps {
  text: string;
  sender: 'user' | 'system';
  timestamp?: string;
  canSave?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ text, sender, timestamp, canSave }) => {
  const isUser = sender === 'user';
  const { colors, theme } = useTheme();

  const handleSave = async () => {
    try {
      const existingNotes = await AsyncStorage.getItem('sude_notes');
      const notes = existingNotes ? JSON.parse(existingNotes) : [];
      
      const newNote = {
        id: Date.now().toString(),
        text: text,
        timestamp: new Date().toLocaleString('tr-TR'),
      };
      
      await AsyncStorage.setItem('sude_notes', JSON.stringify([...notes, newNote]));
      Alert.alert('Başarılı', 'Not kaydedildi!');
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  return (
    <View style={[
      styles.container, 
      isUser ? styles.userContainer : styles.systemContainer
    ]}>
      <View style={[
        styles.bubble, 
        isUser 
          ? { backgroundColor: colors.primary, borderBottomRightRadius: 2 } 
          : { 
              backgroundColor: theme === 'light' ? colors.surface : colors.surface + 'CC', 
              borderBottomLeftRadius: 2, 
              borderWidth: 1, 
              borderColor: theme === 'light' ? colors.border : 'rgba(255,255,255,0.1)' 
            }
      ]}>
        <Text style={[
          styles.text, 
          isUser ? { color: '#FFFFFF' } : { color: colors.text }
        ]}>
          {text}
        </Text>
        <View style={styles.footer}>
          {timestamp && (
            <Text style={[
              styles.timestamp, 
              isUser ? { color: 'rgba(255,255,255,0.7)' } : { color: colors.textSecondary }
            ]}>
              {timestamp}
            </Text>
          )}
          {canSave && !isUser && (
            <TouchableOpacity onPress={handleSave} style={[styles.saveButton, { backgroundColor: theme === 'light' ? '#E8F0FE' : 'rgba(255,255,255,0.05)' }]}>
              <Text style={[styles.saveText, { color: colors.primary }]}>💾 Kaydet</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 5,
    flexDirection: 'row',
    width: '100%',
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  systemContainer: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 15,
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  timestamp: {
    fontSize: 11,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  saveText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
});

export default MessageBubble;
