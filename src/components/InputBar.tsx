import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputBarProps {
  placeholder?: string;
  buttonLabel?: string;
  backgroundColor?: string;
  onSend?: (text: string) => void;
  voiceProps?: {
    isListening: boolean;
    voiceText: string;
    onVoiceStart: () => void;
    onVoiceStop: () => void;
  };
}

const InputBar: React.FC<InputBarProps> = ({ 
  placeholder = 'Bir mesaj yazın...', 
  buttonLabel = 'Gönder',
  backgroundColor = '#FFFFFF',
  onSend,
  voiceProps
}) => {
  const [text, setText] = useState('');

  // Sync with voice text when it changes
  useEffect(() => {
    if (voiceProps?.voiceText) {
      setText(voiceProps.voiceText);
    }
  }, [voiceProps?.voiceText]);

  const handleSend = () => {
    if (text.trim() && onSend) {
      onSend(text);
      setText('');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Pressable 
        style={({ pressed }) => [
          styles.voiceButton, 
          (voiceProps?.isListening || pressed) && { backgroundColor: 'red', borderRadius: 20 }
        ]} 
        onPressIn={() => {
          if (voiceProps?.onVoiceStart) voiceProps.onVoiceStart();
        }}
        onPressOut={() => {
          if (voiceProps?.onVoiceStop) voiceProps.onVoiceStop();
        }}
      >
        <Ionicons 
          name={voiceProps?.isListening ? "mic" : "mic-outline"} 
          size={24} 
          color={voiceProps?.isListening ? "#FFFFFF" : "#1A73E8"} 
        />
      </Pressable>
      <TextInput
        style={styles.input}
        placeholder={voiceProps?.isListening ? 'Dinleniyor...' : placeholder}
        value={text}
        onChangeText={setText}
        multiline
      />
      {voiceProps?.isListening && (
        <View style={styles.listeningOverlay}>
          <ActivityIndicator size="small" color="#FF3B30" />
          <Text style={styles.listeningText}>Dinleniyor...</Text>
        </View>
      )}
      <TouchableOpacity 
        style={styles.button} 
        disabled={!text.trim()}
        onPress={handleSend}
      >
        <Ionicons name="send" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingBottom: 30, // For safe area
  },
  voiceButton: {
    padding: 8,
    marginRight: 5,
  },
  listening: {
    backgroundColor: '#FFE5E5',
    borderRadius: 20,
  },
  input: {
    flex: 1,
    backgroundColor: '#F1F3F4',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    color: '#3C4043',
  },
  button: {
    marginLeft: 10,
    backgroundColor: '#1A73E8',
    borderRadius: 25,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  listeningOverlay: {
    position: 'absolute',
    left: 60,
    right: 70,
    top: 15,
    bottom: 35,
    backgroundColor: '#F1F3F4',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    zIndex: 10,
  },
  listeningText: {
    marginLeft: 10,
    color: '#FF3B30',
    fontWeight: '500',
  },
});

export default InputBar;
