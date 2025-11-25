import { LinearGradient } from 'expo-linear-gradient';
import { Bot, User } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Markdown from 'react-native-markdown-display';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
}

export default function ChatMessage({ message, isUser }: ChatMessageProps) {
  
  // Culorile pentru Avatar
  const avatarColors = isUser 
    ? ['#14b8a6', '#0891b2'] // Teal to Cyan (User)
    : ['#f97316', '#ea580c']; // Orange (Bot)

  return (
    <View style={[
      styles.container, 
      isUser ? styles.containerUser : styles.containerBot
    ]}>
      
      {/* 1. AVATAR */}
      <LinearGradient
        colors={avatarColors as any}
        style={styles.avatar}
      >
        {isUser ? (
          <User size={20} color="#fff" />
        ) : (
          <Bot size={20} color="#fff" />
        )}
      </LinearGradient>

      {/* 2. MESAJ (BUBBLE) */}
      {isUser ? (
        // Bula Userului (Gradient + Text Simplu)
        <LinearGradient
          colors={['#0d9488', '#0891b2']}
          style={[styles.bubble, styles.bubbleUser]}
        >
          <Text style={styles.textUser}>{message}</Text>
        </LinearGradient>
      ) : (
        // Bula Botului (Alb + Markdown)
        <View style={[styles.bubble, styles.bubbleBot]}>
          <Markdown style={markdownStyles}>
            {message}
          </Markdown>
        </View>
      )}
    </View>
  );
}

// Stiluri pentru Layout
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
    alignItems: 'flex-start', // Aliniem sus pentru mesaje lungi
  },
  containerUser: {
    flexDirection: 'row-reverse', // Userul în dreapta
  },
  containerBot: {
    flexDirection: 'row', // Botul în stânga
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    // Umbră ușoară la avatar
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  bubble: {
    maxWidth: '80%', // Să nu ocupe tot ecranul
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  bubbleUser: {
    borderTopRightRadius: 4, // Colț ascuțit dreapta sus
  },
  bubbleBot: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 4, // Colț ascuțit stânga sus
    borderWidth: 1,
    borderColor: '#f1f5f9',
    // Umbră
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textUser: {
    color: '#fff',
    fontSize: 15,
    lineHeight: 22,
  }
});

// Stiluri specifice pentru Markdown (Textul Botului)
// Aici replicăm stilul din Web: Bold portocaliu, liste, etc.
const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1e293b', // Slate-800
  },
  // Stil pentru **text bold** -> Portocaliu
  strong: {
    color: '#ea580c', // Orange-600
    fontWeight: 'bold',
  },
  // Stil pentru liste (bullet points)
  bullet_list: {
    marginTop: 8,
    marginBottom: 8,
  },
  list_item: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 4,
  },
  // Iconița de la bullet point
  bullet_list_icon: {
    color: '#f97316', // Orange-500
    fontSize: 20, // Facem punctul mai mare
    marginRight: 8,
    marginTop: -2, // Ajustare fină
  },
});