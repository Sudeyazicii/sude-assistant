import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

interface MessageBubbleProps {
  text: string;
  sender: 'user' | 'system';
  timestamp?: string;
  canSave?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ text, sender, timestamp, canSave }) => {
  const isUser = sender === 'user';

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
        isUser ? styles.userBubble : styles.systemBubble
      ]}>
        <Text style={[
          styles.text, 
          isUser ? styles.userText : styles.systemText
        ]}>
          {text}
        </Text>
        <View style={styles.footer}>
          {timestamp && (
            <Text style={[
              styles.timestamp, 
              isUser ? styles.userTimestamp : styles.systemTimestamp
            ]}>
              {timestamp}
            </Text>
          )}
          {canSave && !isUser && (
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <Text style={styles.saveText}>💾 Kaydet</Text>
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
  userBubble: {
    backgroundColor: '#1A73E8',
    borderBottomRightRadius: 2,
  },
  systemBubble: {
    backgroundColor: '#F1F3F4',
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#E8EAED',
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: '#FFFFFF',
  },
  systemText: {
    color: '#3C4043',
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
  userTimestamp: {
    color: 'rgba(255,255,255,0.7)',
  },
  systemTimestamp: {
    color: '#70757A',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
    backgroundColor: '#E8F0FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  saveText: {
    fontSize: 11,
    color: '#1A73E8',
    fontWeight: 'bold',
    marginLeft: 4,
  },
});

export default MessageBubble;
