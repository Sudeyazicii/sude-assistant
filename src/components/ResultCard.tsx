import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

import { useTheme } from '../context/ThemeContext';

interface ResultCardProps {
  title: string;
  snippet: string;
  url: string;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, snippet, url }) => {
  const { colors, theme } = useTheme();

  const handleOpenLink = async () => {
    await WebBrowser.openBrowserAsync(url);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.primary }]}>{title}</Text>
      <Text style={[styles.snippet, { color: colors.textSecondary }]}>{snippet}</Text>
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={handleOpenLink}>
        <Text style={styles.buttonText}>Daha Fazla Oku</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  snippet: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default ResultCard;
