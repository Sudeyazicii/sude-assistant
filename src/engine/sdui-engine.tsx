import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ComponentRegistry } from './component-registry';
import { useTheme } from '../context/ThemeContext';

interface SDUIComponent {
  type: string;
  props: any;
}

interface SDUISchema {
  screen: string;
  theme?: any;
  layout: SDUIComponent[];
}

interface SDUIRendererProps {
  schema: SDUISchema;
  onSend?: (text: string) => void;
  voiceProps?: {
    isListening: boolean;
    voiceText: string;
    onVoiceStart: () => void;
    onVoiceStop: () => void;
  };
}

const SDUIRenderer: React.FC<SDUIRendererProps> = ({ schema, onSend, voiceProps }) => {
  const { colors } = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {schema.layout.map((component, index) => {
        const Component = ComponentRegistry[component.type];
        if (!Component) {
          console.warn(`Component type "${component.type}" not found in registry.`);
          return null;
        }

        // Special handling for MessageList to take remaining space
        const extraStyle = component.type === 'MessageList' ? { flex: 1 } : {};

        // Pass onSend to InputBar explicitly or any component that might use it
        const componentProps = {
          ...component.props,
          onSend: component.type === 'InputBar' ? onSend : undefined,
          voiceProps: component.type === 'InputBar' ? voiceProps : undefined,
        };

        return (
          <View key={`${component.type}-${index}`} style={extraStyle as any}>
            <Component {...componentProps} />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SDUIRenderer;
export type { SDUISchema, SDUIComponent };
