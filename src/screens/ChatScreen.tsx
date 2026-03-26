import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, StyleSheet, StatusBar, ActivityIndicator, Alert, Platform, View } from 'react-native';
import SDUIRenderer, { SDUISchema } from '../engine/sdui-engine';
import localSchema from '../../assets/ui-schema.json';
import { performSearch } from '../services/search-service';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import { useTheme } from '../context/ThemeContext';

export default function ChatScreen() {
  const [schema, setSchema] = useState<SDUISchema | null>(null);
  const [loading, setLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const recognition = useRef<any>(null);
  const { colors, theme } = useTheme();

  useEffect(() => {
    if (Platform.OS === 'web') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognition.current = new SpeechRecognition();
        recognition.current.continuous = true;
        recognition.current.interimResults = true;
        recognition.current.lang = 'tr-TR';

        recognition.current.onstart = () => setIsListening(true);
        recognition.current.onend = () => setIsListening(false);
        recognition.current.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0])
            .map((result: any) => result.transcript)
            .join('');
          setVoiceText(transcript);
        };
        recognition.current.onerror = (event: any) => {
          console.error('Web Speech Error:', event.error);
          setIsListening(false);
        };
      }
    } else {
      Voice.onSpeechStart = () => setIsListening(true);
      Voice.onSpeechEnd = () => setIsListening(false);
      Voice.onSpeechError = (e: SpeechErrorEvent) => {
        console.error('Speech Error:', e);
        setIsListening(false);
        if (e.error?.message?.includes('permission')) {
          Alert.alert('İzin Hatası', 'Mikrofon izni verilmedi.');
        }
      };
      Voice.onSpeechResults = (e: SpeechResultsEvent) => {
        if (e.value && e.value[0]) {
          setVoiceText(e.value[0]);
        }
      };
    }

    const fetchSchema = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSchema(localSchema as any);
      } catch (error) {
        console.error('Failed to fetch UI schema:', error);
        setSchema(localSchema as any);
      } finally {
        setLoading(false);
      }
    };
    fetchSchema();

    return () => {
      if (Platform.OS === 'web') {
        if (recognition.current) recognition.current.stop();
      } else {
        Voice.destroy().then(Voice.removeAllListeners);
      }
    };
  }, []);

  const handleVoiceStart = async () => {
    if (Platform.OS === 'web') {
      if (recognition.current) {
        try {
          setVoiceText('');
          setIsListening(true);
          recognition.current.start();
        } catch (e) {
          console.error('Web Speech Start error:', e);
          setIsListening(false);
        }
      } else {
        Alert.alert('Hata', 'Tarayıcınız ses tanımayı desteklemiyor.');
      }
    } else {
      try {
        setVoiceText('');
        setIsListening(true);
        await Voice.start('tr-TR');
      } catch (e) {
        console.error(e);
        setIsListening(false);
        Alert.alert('Hata', 'Ses tanıma başlatılamadı.');
      }
    }
  };

  const handleVoiceStop = async () => {
    if (Platform.OS === 'web') {
      if (recognition.current) {
        recognition.current.stop();
      }
    } else {
      try {
        await Voice.stop();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSend = async (text: string) => {
    if (!schema) return;

    const updatedLayout = [...schema.layout];
    const messageListIndex = updatedLayout.findIndex(c => c.type === 'MessageList');
    if (messageListIndex === -1) return;

    const currentMessages = [...updatedLayout[messageListIndex].props.messages];
    const userMessage = {
      id: Date.now().toString(),
      text: text,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    updatedLayout[messageListIndex] = {
      ...updatedLayout[messageListIndex],
      props: { ...updatedLayout[messageListIndex].props, messages: [...currentMessages, userMessage] }
    };
    setSchema({ ...schema, layout: updatedLayout });

    await new Promise(resolve => setTimeout(resolve, 300));
    const searchingMessage = {
      id: (Date.now() + 1).toString(),
      text: "🔍 Araştırıyorum...",
      sender: 'system',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const searchLayout = [...updatedLayout];
    searchLayout[messageListIndex] = {
      ...searchLayout[messageListIndex],
      props: { ...searchLayout[messageListIndex].props, messages: [...currentMessages, userMessage, searchingMessage] }
    };
    setSchema({ ...schema, layout: searchLayout });

    let assistantResponseText = "";
    let searchResults: any[] | undefined;
    try {
      const response = await performSearch(text);
      assistantResponseText = response.text;
      searchResults = response.results;
    } catch (error) {
      assistantResponseText = "Sistemsel bir hata nedeniyle internete erişemiyorum.";
    }

    const finalLayout = [...updatedLayout];
    const assistantReply = {
      id: (Date.now() + 2).toString(),
      text: assistantResponseText,
      sender: 'system',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      results: searchResults, // Pass structured results
      canSave: true
    };

    finalLayout[messageListIndex] = {
      ...finalLayout[messageListIndex],
      props: { ...finalLayout[messageListIndex].props, messages: [...currentMessages, userMessage, assistantReply] }
    };
    setSchema({ ...schema, layout: finalLayout });
  };

  if (loading && !schema) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'light' ? "dark-content" : "light-content"} />
      {schema && (
        <SDUIRenderer 
          schema={schema} 
          onSend={handleSend}
          voiceProps={{
            isListening,
            voiceText,
            onVoiceStart: handleVoiceStart,
            onVoiceStop: handleVoiceStop
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
