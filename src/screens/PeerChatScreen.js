import React, { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiClient } from '../config/api';
import { isSupabaseClientConfigured, supabase } from '../config/supabase';
import { useApp } from '../context/AppContext';

export default function PeerChatScreen({ navigation, route }) {
  const { backendConnected } = useApp();
  const peer = route.params?.peer || { alias: 'Hari Wiguna', topic: 'Beban Kerja & Burnout' };
  const sessionId = route.params?.sessionId;

  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender_alias: peer.alias,
      isSelf: false,
      content: `Halo! Saya ${peer.alias}. Saya juga sedang menghadapi ${peer.topic.toLowerCase()}. Kamu tidak sendirian, cerita saja pelan-pelan ya.`,
    },
  ]);
  const [input, setInput] = useState('');

  useEffect(() => {
    if (!backendConnected || !sessionId || sessionId.startsWith('demo-')) return undefined;

    apiClient
      .get(`/peer/sessions/${sessionId}/messages`)
      .then((res) => {
        if (res.data?.messages?.length > 0) {
          setMessages(
            res.data.messages.map((m) => ({
              ...m,
              isSelf: m.sender_alias?.includes('Anda'),
            }))
          );
        }
      })
      .catch(() => {});

    if (!isSupabaseClientConfigured || !supabase) return undefined;
    const channel = supabase
      .channel(`peer-chat-${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'peer_messages',
          filter: `session_id=eq.${sessionId}`,
        },
        (payload) => {
          const msg = payload.new;
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, { ...msg, isSelf: msg.sender_alias?.includes('Anda') }];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [backendConnected, sessionId]);

  async function handleSend() {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');

    const optimistic = {
      id: `local-${Date.now()}`,
      sender_alias: 'Anda (Anonim)',
      isSelf: true,
      content: text,
    };
    setMessages((prev) => [...prev, optimistic]);

    if (backendConnected && sessionId && !sessionId.startsWith('demo-')) {
      try {
        await apiClient.post(`/peer/sessions/${sessionId}/messages`, { content: text });
      } catch {
        // tetap tampilkan secara lokal
      }
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={20} color="#1E1B4B" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerName}>{peer.alias} (Anonim)</Text>
          <Text style={styles.headerSub}>Topik: {peer.topic}</Text>
        </View>
        <View style={styles.secureBadge}>
          <Ionicons name="shield-checkmark-outline" size={14} color="#10B981" />
          <Text style={styles.secureText}>Aman</Text>
        </View>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.isSelf ? styles.bubbleSelf : styles.bubblePeer]}>
            <Text style={[styles.bubbleSender, item.isSelf && { color: '#E0E7FF' }]}>
              {item.sender_alias}
            </Text>
            <Text style={[styles.bubbleText, item.isSelf && { color: '#FFFFFF' }]}>
              {item.content}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Tulis pesan dukungan..."
          placeholderTextColor="#94A3B8"
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Ionicons name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F6FC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EDEBF8',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  headerSub: {
    fontSize: 11,
    color: '#64748B',
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  secureText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 18,
    padding: 12,
  },
  bubblePeer: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBF8',
  },
  bubbleSelf: {
    alignSelf: 'flex-end',
    backgroundColor: '#5B4CE6',
  },
  bubbleSender: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5B4CE6',
    marginBottom: 4,
  },
  bubbleText: {
    fontSize: 13,
    color: '#1E1B4B',
    lineHeight: 19,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EDEBF8',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F8F7FD',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 13,
    color: '#1E1B4B',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#5B4CE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
