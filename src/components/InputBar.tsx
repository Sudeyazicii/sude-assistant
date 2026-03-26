import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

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
  onSend,
  voiceProps
}) => {
  const [text, setText] = useState('');
  const { colors, theme } = useTheme();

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
    <View style={[styles.container, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <Pressable 
        style={({ pressed }) => [
          styles.voiceButton, 
          (voiceProps?.isListening || pressed) && { backgroundColor: colors.error + '22', borderRadius: 20 }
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
          color={voiceProps?.isListening ? colors.error : colors.primary} 
        />
      </Pressable>
      
      <TextInput
        style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
        placeholder={voiceProps?.isListening ? 'Dinleniyor...' : placeholder}
        placeholderTextColor={colors.textSecondary}
        value={text}
        onChangeText={setText}
        multiline
      />

      {voiceProps?.isListening && (
        <View style={[styles.listeningOverlay, { backgroundColor: colors.background }]}>
          <ActivityIndicator size="small" color={colors.error} />
          <Text style={[styles.listeningText, { color: colors.error }]}>Dinleniyor...</Text>
        </View>
      )}

      <TouchableOpacity 
        style={[styles.button, { backgroundColor: colors.primary }]} 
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
    paddingBottom: 30,
  },
  voiceButton: {
    padding: 8,
    marginRight: 5,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
  },
  button: {
    marginLeft: 10,
    borderRadius: 25,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listeningOverlay: {
    position: 'absolute',
    left: 60,
    right: 70,
    top: 15,
    bottom: 35,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    zIndex: 10,
  },
  listeningText: {
    marginLeft: 10,
    fontWeight: '500',
  },
});

export default InputBar;
