import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import MessageBubble from './MessageBubble';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'system';
  timestamp?: string;
  canSave?: boolean;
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
        <MessageBubble 
          text={item.text} 
          sender={item.sender} 
          timestamp={item.timestamp} 
          canSave={item.canSave}
        />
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
