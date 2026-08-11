import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useApp } from './context';

export default function ChatScreen() {
  const { messages, sendChatMessage, user } = useApp();
  const router = useRouter();

  const [inputText, setInputText] = useState('');

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText;
    setInputText('');
    await sendChatMessage(textToSend);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* Top Bar Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color="#191c1d" />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <View style={styles.avatarCircle}>
              <MaterialIcons name="local-pizza" size={20} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Guau! Pizza Soporte</Text>
              <Text style={styles.headerStatus}>● En línea ahora</Text>
            </View>
          </View>

          <View style={{ width: 32 }} />
        </View>

        {/* Message History */}
        <ScrollView
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dateBadgeContainer}>
            <Text style={styles.dateBadgeText}>Hoy</Text>
          </View>

          {messages.map((msg) => {
            const isMe = msg.sender === 'customer';
            return (
              <View
                key={msg.id}
                style={[styles.msgWrapper, isMe ? styles.msgRight : styles.msgLeft]}
              >
                <View style={[styles.msgBubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
                  <Text style={[styles.msgText, isMe ? styles.msgTextRight : styles.msgTextLeft]}>
                    {msg.text}
                  </Text>
                  <Text style={[styles.msgTime, isMe ? styles.msgTimeRight : styles.msgTimeLeft]}>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder="Escribe tu mensaje aquí..."
            placeholderTextColor="#916f65"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <MaterialIcons name="send" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 12 : 6,
    paddingBottom: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#edeeef',
  },
  backBtn: {
    padding: 6,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#191c1d',
  },
  headerStatus: {
    fontSize: 12,
    color: '#76b947',
    fontWeight: '600',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  dateBadgeContainer: {
    alignSelf: 'center',
    backgroundColor: '#edeeef',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  dateBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5c4037',
  },
  msgWrapper: {
    flexDirection: 'row',
    width: '100%',
  },
  msgLeft: {
    justifyContent: 'flex-start',
  },
  msgRight: {
    justifyContent: 'flex-end',
  },
  msgBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
  },
  bubbleLeft: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#edeeef',
  },
  bubbleRight: {
    backgroundColor: '#aa3000',
    borderTopRightRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  msgTextLeft: {
    color: '#191c1d',
  },
  msgTextRight: {
    color: '#ffffff',
  },
  msgTime: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  msgTimeLeft: {
    color: '#916f65',
  },
  msgTimeRight: {
    color: '#ffdbd0',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#edeeef',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e1e3e4',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: '#191c1d',
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#aa3000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#e1e3e4',
  },
});
