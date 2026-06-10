import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, Pressable,
  KeyboardAvoidingView, Platform, Modal, ScrollView, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useGame } from '@/hooks/useGame';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { ChatMessage, PrivateMessage, UserProfile, profileService } from '@/services/supabaseService';

const { width } = Dimensions.get('window');

function MessageBubble({ msg, isOwn }: { msg: ChatMessage; isOwn: boolean }) {
  if (msg.type === 'system') {
    return (
      <View style={styles.systemMsg}>
        <Text style={styles.systemMsgText}>{msg.message}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.bubbleRow, isOwn && styles.bubbleRowOwn]}>
      {!isOwn ? (
        <View style={styles.avatar}>
          <MaterialIcons name="person" size={18} color={Colors.textMuted} />
        </View>
      ) : null}
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        {!isOwn ? <Text style={styles.bubbleName}>{msg.user_name}</Text> : null}
        <Text style={[styles.bubbleText, isOwn && styles.bubbleTextOwn]}>{msg.message}</Text>
        <Text style={[styles.bubbleTime, isOwn && styles.bubbleTimeOwn]}>
          {new Date(msg.created_at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}
          {msg.type === 'battle' ? ' ⚔️' : ''}
        </Text>
      </View>
    </View>
  );
}

function PrivateBubble({ msg, isOwn }: { msg: PrivateMessage; isOwn: boolean }) {
  return (
    <View style={[styles.bubbleRow, isOwn && styles.bubbleRowOwn]}>
      <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, isOwn && styles.bubbleTextOwn]}>{msg.message}</Text>
        <Text style={[styles.bubbleTime, isOwn && styles.bubbleTimeOwn]}>
          {new Date(msg.created_at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' })}
          {!msg.is_read && !isOwn ? ' 🔵' : ''}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    chatMessages, privateMessages, friends,
    isLoadingChat, loadChat, sendMessage,
    loadPrivateMessages, sendPrivateMessage,
    loadFriends, sendFriendRequest,
    searchPlayers,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'global' | 'private' | 'friends'>('global');
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<UserProfile | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadChat();
    loadFriends();
    const interval = setInterval(loadChat, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedFriend) {
      loadPrivateMessages(selectedFriend.id);
      const iv = setInterval(() => loadPrivateMessages(selectedFriend.id), 5000);
      return () => clearInterval(iv);
    }
  }, [selectedFriend]);

  useEffect(() => {
    if (chatMessages.length > 0 && activeTab === 'global') {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [chatMessages, activeTab]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;
    setInput('');
    setIsSending(true);
    if (activeTab === 'global') {
      await sendMessage(text);
    } else if (activeTab === 'private' && selectedFriend) {
      await sendPrivateMessage(selectedFriend.id, text);
    }
    setIsSending(false);
  };

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    const results = await searchPlayers(q);
    setSearchResults(results.filter(r => r.id !== user?.id));
  };

  const handleAddFriend = async (targetId: string) => {
    await sendFriendRequest(targetId);
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const openPrivateChat = (friend: UserProfile) => {
    setSelectedFriend(friend);
    setActiveTab('private');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {/* Header */}
      <LinearGradient colors={['#1a0000', '#0a0a0a']} style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerRow}>
          {activeTab === 'private' && selectedFriend ? (
            <Pressable onPress={() => { setActiveTab('global'); setSelectedFriend(null); }} hitSlop={12}>
              <MaterialIcons name="arrow-back" size={22} color={Colors.textPrimary} />
            </Pressable>
          ) : <View style={{ width: 22 }} />}
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={styles.headerTitle}>
              {activeTab === 'global' ? '💬 الدردشة العامة' :
               activeTab === 'private' && selectedFriend ? `💬 ${selectedFriend.display_name || selectedFriend.email}` :
               '👥 الأصدقاء'}
            </Text>
            {activeTab === 'global' && <Text style={styles.headerSub}>{chatMessages.length} رسالة</Text>}
          </View>
          <Pressable onPress={() => setShowSearch(true)} hitSlop={12}>
            <MaterialIcons name="person-add" size={22} color={Colors.primary} />
          </Pressable>
        </View>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {(['global', 'friends', 'private'] as const).map(tab => (
            <Pressable
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => { setActiveTab(tab); if (tab !== 'private') setSelectedFriend(null); }}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'global' ? '🌐 عام' : tab === 'friends' ? '👥 أصدقاء' : '💌 خاص'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.flagBar}>
          <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
          <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
          <View style={[styles.stripe, { backgroundColor: '#333' }]} />
        </View>
      </LinearGradient>

      {/* Global Chat */}
      {activeTab === 'global' ? (
        <FlatList
          ref={listRef}
          data={chatMessages}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <MessageBubble msg={item} isOwn={item.user_id === user?.id} />}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
      ) : null}

      {/* Friends List */}
      {activeTab === 'friends' ? (
        <ScrollView style={{ flex: 1, backgroundColor: Colors.background }} contentContainerStyle={{ padding: Spacing.md }}>
          {friends.length === 0 ? (
            <View style={styles.emptyFriends}>
              <MaterialIcons name="group-add" size={60} color={Colors.textMuted} />
              <Text style={styles.emptyText}>لا أصدقاء بعد</Text>
              <Text style={styles.emptySubText}>ابحث عن لاعبين وأضفهم كأصدقاء</Text>
              <Pressable style={styles.addFriendBtn} onPress={() => setShowSearch(true)}>
                <LinearGradient colors={['#CC0000', '#880000']} style={styles.addFriendBtnGrad}>
                  <Text style={styles.addFriendBtnText}>+ إضافة صديق</Text>
                </LinearGradient>
              </Pressable>
            </View>
          ) : (
            <>
              <Pressable style={styles.addFriendBtnSmall} onPress={() => setShowSearch(true)}>
                <MaterialIcons name="person-add" size={18} color={Colors.primary} />
                <Text style={styles.addFriendBtnSmallText}>إضافة صديق جديد</Text>
              </Pressable>
              {friends.map(f => (
                <Pressable key={f.id} style={styles.friendCard} onPress={() => openPrivateChat(f)}>
                  <View style={[styles.friendAvatar, { borderColor: f.is_online ? Colors.success : Colors.border }]}>
                    <MaterialIcons name="person" size={28} color={Colors.primary} />
                    {f.is_online ? <View style={styles.onlineDot} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.friendName}>{f.display_name || f.email}</Text>
                    <Text style={styles.friendInfo}>{f.governorate || ''} {f.phone ? `• 📱 ${f.phone}` : ''}</Text>
                    <Text style={[styles.friendStatus, { color: f.is_online ? Colors.success : Colors.textMuted }]}>
                      {f.is_online ? 'متصل الآن' : 'غير متصل'}
                    </Text>
                  </View>
                  <View style={styles.friendActions}>
                    <Pressable style={styles.chatBtn} onPress={() => openPrivateChat(f)}>
                      <MaterialIcons name="chat" size={20} color={Colors.primary} />
                    </Pressable>
                  </View>
                </Pressable>
              ))}
            </>
          )}
        </ScrollView>
      ) : null}

      {/* Private Chat */}
      {activeTab === 'private' && selectedFriend ? (
        <FlatList
          data={privateMessages}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <PrivateBubble msg={item} isOwn={item.sender_id === user?.id} />}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
        />
      ) : null}

      {/* Private (no friend selected) */}
      {activeTab === 'private' && !selectedFriend ? (
        <View style={[styles.emptyFriends, { flex: 1, backgroundColor: Colors.background }]}>
          <MaterialIcons name="forum" size={60} color={Colors.textMuted} />
          <Text style={styles.emptyText}>اختر صديقاً للمحادثة الخاصة</Text>
          <Pressable onPress={() => setActiveTab('friends')}>
            <Text style={{ color: Colors.primary, marginTop: 8, fontSize: FontSize.md }}>انتقل إلى الأصدقاء</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Input */}
      {(activeTab === 'global' || (activeTab === 'private' && selectedFriend)) ? (
        <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="اكتب رسالتك..."
            placeholderTextColor={Colors.textMuted}
            multiline
            textAlign="right"
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <Pressable
            style={({ pressed }) => [styles.sendBtn, pressed && { opacity: 0.8 }, (!input.trim() || isSending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!input.trim() || isSending}
            hitSlop={8}
          >
            <LinearGradient colors={['#CC0000', '#880000']} style={styles.sendBtnGrad}>
              <MaterialIcons name="send" size={20} color={Colors.textPrimary} />
            </LinearGradient>
          </Pressable>
        </View>
      ) : null}

      {/* Search Modal */}
      <Modal visible={showSearch} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + 20 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🔍 البحث عن لاعبين</Text>
              <Pressable onPress={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]); }} hitSlop={12}>
                <MaterialIcons name="close" size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>
            <View style={styles.searchInputRow}>
              <MaterialIcons name="search" size={20} color={Colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={handleSearch}
                placeholder="ابحث بالاسم أو البريد أو الجوال..."
                placeholderTextColor={Colors.textMuted}
                textAlign="right"
                autoFocus
              />
            </View>
            <ScrollView style={{ flex: 1 }}>
              {searchResults.map(r => (
                <View key={r.id} style={styles.searchResult}>
                  <View style={styles.searchResultAvatar}>
                    <MaterialIcons name="person" size={24} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.searchResultName}>{r.display_name || r.email}</Text>
                    <Text style={styles.searchResultInfo}>
                      {r.governorate || ''} {r.phone ? `• 📱 ${r.phone}` : ''}
                    </Text>
                    <Text style={styles.searchResultLevel}>⭐ مستوى {r.level} • {r.wins} انتصار</Text>
                  </View>
                  <Pressable style={styles.addBtn} onPress={() => handleAddFriend(r.id)}>
                    <LinearGradient colors={['#CC0000', '#880000']} style={styles.addBtnGrad}>
                      <MaterialIcons name="person-add" size={18} color={Colors.textPrimary} />
                    </LinearGradient>
                  </Pressable>
                </View>
              ))}
              {searchQuery.length >= 2 && searchResults.length === 0 ? (
                <Text style={styles.noResults}>لا توجد نتائج</Text>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  headerTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: Colors.textSecondary },
  tabRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  tab: { flex: 1, paddingVertical: 7, borderRadius: Radius.full, backgroundColor: Colors.surfaceCard, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: FontWeight.medium },
  tabTextActive: { color: Colors.textPrimary, fontWeight: FontWeight.semiBold },
  flagBar: { flexDirection: 'row', height: 3, borderRadius: 2, overflow: 'hidden' },
  stripe: { flex: 1 },
  messagesList: { padding: Spacing.md, flexGrow: 1, backgroundColor: Colors.background },
  systemMsg: { alignItems: 'center', marginVertical: Spacing.sm },
  systemMsgText: { fontSize: FontSize.xs, color: Colors.textMuted, backgroundColor: Colors.surfaceCard, paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full },
  bubbleRow: { flexDirection: 'row', marginBottom: Spacing.sm, alignItems: 'flex-end' },
  bubbleRowOwn: { flexDirection: 'row-reverse' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceCard, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.xs },
  bubble: { maxWidth: '75%', borderRadius: Radius.lg, padding: Spacing.md },
  bubbleOther: { backgroundColor: Colors.surfaceCard, borderBottomLeftRadius: 4, marginLeft: Spacing.xs },
  bubbleOwn: { backgroundColor: Colors.primaryDark, borderBottomRightRadius: 4 },
  bubbleName: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semiBold, marginBottom: 2, textAlign: 'right' },
  bubbleText: { fontSize: FontSize.md, color: Colors.textPrimary, lineHeight: 22 },
  bubbleTextOwn: { textAlign: 'right' },
  bubbleTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  bubbleTimeOwn: { textAlign: 'right' },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', padding: Spacing.md, backgroundColor: Colors.surfaceCard, borderTopWidth: 1, borderTopColor: Colors.border, gap: Spacing.sm },
  input: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10, color: Colors.textPrimary, fontSize: FontSize.md, maxHeight: 100, borderWidth: 1, borderColor: Colors.border, textAlign: 'right' },
  sendBtn: { borderRadius: Radius.full, overflow: 'hidden' },
  sendBtnGrad: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { opacity: 0.5 },
  // Friends
  emptyFriends: { alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, flex: 1 },
  emptyText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary, marginTop: Spacing.md },
  emptySubText: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, textAlign: 'center' },
  addFriendBtn: { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.xl },
  addFriendBtnGrad: { paddingHorizontal: 24, paddingVertical: 12 },
  addFriendBtnText: { color: Colors.textPrimary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  addFriendBtnSmall: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surfaceCard, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md, justifyContent: 'center' },
  addFriendBtnSmallText: { color: Colors.primary, fontSize: FontSize.md, fontWeight: FontWeight.semiBold },
  friendCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceCard, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  friendAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success, borderWidth: 2, borderColor: Colors.surfaceCard },
  friendName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  friendInfo: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  friendStatus: { fontSize: FontSize.xs, marginTop: 2 },
  friendActions: { flexDirection: 'row', gap: 8 },
  chatBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  // Search Modal
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surfaceCard, borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.lg, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  modalTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  searchInputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.md },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: FontSize.md, textAlign: 'right' },
  searchResult: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  searchResultAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surfaceCard, justifyContent: 'center', alignItems: 'center' },
  searchResultName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.textPrimary },
  searchResultInfo: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  searchResultLevel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  addBtn: { borderRadius: Radius.full, overflow: 'hidden' },
  addBtnGrad: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  noResults: { textAlign: 'center', color: Colors.textMuted, fontSize: FontSize.sm, marginTop: Spacing.xl },
});
