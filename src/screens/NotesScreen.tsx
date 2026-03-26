import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, Alert, Clipboard, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import Header from '../components/Header';
import { CustomAlert } from '../components/CustomAlert';

interface Note {
  id: string;
  text: string;
  timestamp: string;
}

export default function NotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const { colors, theme } = useTheme();

  const loadNotes = async () => {
    try {
      const savedNotes = await AsyncStorage.getItem('sude_notes');
      if (savedNotes) {
        setNotes(JSON.parse(savedNotes).reverse());
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const generateReport = async () => {
    const timestamp = new Date().toLocaleString('tr-TR');
    const reportText = `# SUDE Sistem Raporu 📊
**Oluşturulma Tarihi:** ${timestamp}

## 🏗️ Mimari (Architecture)
- **Model:** Server-Driven UI (SDUI) Mapper
- **Engine:** Dynamic Component Renderer

## 🛠️ Kullanılan Teknolojiler
- **Search:** Serper API (Live Web Data)
- **Voice:** @react-native-voice/voice (Voice-to-Text)
- **Storage:** AsyncStorage Persistence
- **UI:** Custom Theme Context (Dark/Light Mode)

## 📊 Not İstatistikleri
- **Toplam Kayıtlı Not:** ${notes.length}
- **Son Güncelleme:** ${notes.length > 0 ? notes[0].timestamp : 'Henüz not yok'}

---
*Bu rapor SUDE V2 tarafından otomatik oluşturulmuştur.*`;

    try {
      const existingReports = await AsyncStorage.getItem('sude_reports');
      const reports = existingReports ? JSON.parse(existingReports) : [];
      
      const newReport: Note = {
        id: Date.now().toString(),
        text: reportText,
        timestamp: timestamp,
      };
      
      const updatedReports = [newReport, ...reports];
      await AsyncStorage.setItem('sude_reports', JSON.stringify(updatedReports));
      
      Alert.alert('Başarılı', 'Sistem raporu oluşturuldu! Artık "Raporlar" sekmesinden erişebilirsin. ✅');
    } catch (error) {
      Alert.alert('Hata', 'Rapor oluşturulamadı.');
    }
  };

  const deleteNote = (id: string) => {
    setPendingDeleteId(id);
    setAlertVisible(true);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;
    try {
      const saved = await AsyncStorage.getItem('sude_notes');
      if (saved) {
        const chronological = JSON.parse(saved);
        const filtered = chronological.filter((n: Note) => n.id !== pendingDeleteId);
        await AsyncStorage.setItem('sude_notes', JSON.stringify(filtered));
        setNotes([...filtered].reverse());
      }
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setAlertVisible(false);
      setPendingDeleteId(null);
    }
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert('Başarılı', 'Pano kopyalandı! ✅');
  };

  const filteredNotes = notes.filter(note => 
    note.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderNote = ({ item }: { item: Note }) => (
    <View style={[styles.noteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.noteHeader, { borderBottomColor: colors.border }]}>
        <Text style={[styles.noteTimestamp, { color: colors.textSecondary }]}>{item.timestamp}</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            onPress={() => copyToClipboard(item.text)} 
            style={styles.iconButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="copy-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => deleteNote(item.id)} 
            style={styles.iconButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={[styles.noteText, { color: colors.text }]}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Notlarım" />
      
      <View style={styles.topActions}>
        <TouchableOpacity 
          style={[styles.reportButton, { backgroundColor: colors.primary }]} 
          onPress={generateReport}
        >
          <Ionicons name="document-text" size={18} color="#FFFFFF" />
          <Text style={styles.reportButtonText}>Teknik Rapor Oluştur</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Notlarda ara..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {filteredNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color={colors.border} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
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

      <CustomAlert
        visible={alertVisible}
        title="Notu Sil 🗑️"
        message="Bu notu kalıcı olarak silmek istediğinizden emin misiniz?"
        onConfirm={confirmDelete}
        onCancel={() => setAlertVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topActions: {
    padding: 16,
    paddingBottom: 0,
    alignItems: 'flex-end',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  reportButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  noteCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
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
  },
  noteText: {
    fontSize: 16,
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
    textAlign: 'center',
  },
});
