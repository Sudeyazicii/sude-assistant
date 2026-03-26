import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, Alert, Clipboard } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

interface Note {
  id: string;
  text: string;
  timestamp: string;
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('sude_notes');
      if (savedNotes) {
        setNotes(JSON.parse(savedNotes).reverse()); // Newest first
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  // Reload notes every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const deleteNote = async (id: string) => {
    Alert.alert(
      'Notu Sil',
      'Bu notu silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { 
          text: 'Sil', 
          style: 'destructive',
          onPress: async () => {
            const updatedNotes = notes.filter(n => n.id !== id);
            setNotes(updatedNotes);
            await AsyncStorage.setItem('sude_notes', JSON.stringify(updatedNotes.reverse()));
          }
        },
      ]
    );
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert('Başarılı', 'Pano kopyalandı!');
  };

  const filteredNotes = notes.filter(note => 
    note.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderNote = ({ item }: { item: Note }) => (
    <View style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <Text style={styles.noteTimestamp}>{item.timestamp}</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => copyToClipboard(item.text)} style={styles.iconButton}>
            <Ionicons name="copy-outline" size={20} color="#1A73E8" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteNote(item.id)} style={styles.iconButton}>
            <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.noteText}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notlarım</Text>
      </View>
      
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9AA0A6" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Notlarda ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {filteredNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color="#E0E0E0" />
          <Text style={styles.emptyText}>
            {searchQuery ? 'Sonuç bulunamadı.' : 'Henüz kaydedilmiş bir notun yok.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          renderItem={renderNote}
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#202124',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#3C4043',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  noteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
    paddingBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  iconButton: {
    marginLeft: 15,
  },
  noteTimestamp: {
    fontSize: 12,
    color: '#5F6368',
  },
  noteText: {
    fontSize: 16,
    color: '#3C4043',
    lineHeight: 22,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#9AA0A6',
    textAlign: 'center',
  },
});
