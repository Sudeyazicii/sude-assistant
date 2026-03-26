import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import MessageBubble from './MessageBubble';
import ResultCard from './ResultCard';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'system';
  timestamp?: string;
  canSave?: boolean;
  results?: any[]; // For ResultCard data
}

interface MessageListProps {
  messages: Message[];
}

const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View>
          <MessageBubble 
            text={item.text} 
            sender={item.sender} 
            timestamp={item.timestamp} 
            canSave={item.canSave}
          />
          {item.results && item.results.map((res: any, idx: number) => (
            <ResultCard
              key={`${item.id}-res-${idx}`}
              title={res.title}
              snippet={res.snippet}
              url={res.link || res.url}
            />
          ))}
        </View>
      )}
      contentContainerStyle={styles.content}
      style={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    padding: 15,
  },
});

export default MessageList;
