import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { io, Socket } from 'socket.io-client';

// Design minimalista moderno - preto e branco
const colors = {
  bg: '#000000',
  bgGradient: '#0a0a0a',
  card: 'rgba(255, 255, 255, 0.02)',
  cardBorder: 'rgba(255, 255, 255, 0.05)',
  textPrimary: '#FFFFFF',
  textSecondary: '#6B7280',
  textTertiary: '#4B5563',
  divider: 'rgba(255, 255, 255, 0.1)',
  white: '#FFFFFF',
  btnPrimary: '#FFFFFF',
  btnSecondary: 'rgba(255, 255, 255, 0.05)',
};

// URL do servidor da API
const API_URL = 'http://192.168.241.103:4000';

export default function HomeScreen() {
  const [_socket, setSocket] = useState<Socket | null>(null);
  const [connectionStatus, setConnectionStatus] = useState('OFFLINE');
  const [isConnected, setIsConnected] = useState(false);
  const [solo, setSolo] = useState('--');
  const [temp, setTemp] = useState('--');
  const [bomba, setBomba] = useState('Aguardando...');
  const [bombaLigada, setBombaLigada] = useState(false);
  
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const newSocket = io(API_URL, {
      reconnection: true,
      reconnectionAttempts: 5,
      transports: ['websocket'], // Recomendo para React Native
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnectionStatus('ONLINE');
      setIsConnected(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('OFFLINE');
      setIsConnected(false);
    });

    newSocket.on('dados-atualizados', (dados) => {
      setSolo(dados.solo);
      setTemp(dados.temp);
      setBomba(dados.bomba);
      if (dados.bomba.includes('LIGADA')) {
        setBombaLigada(true);
      } else {
        setBombaLigada(false);
      }
    });

    // Cleanup no desmontar
    return () => {
      newSocket.disconnect();
    };
  }, []);

  const controlarBomba = async (acao: 'ligar' | 'desligar') => {
    try {
      await fetch(`${API_URL}/controlar-bomba`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acao }),
      });
    } catch (error) {
      console.error(`Erro ao enviar comando para /controlar-bomba:`, error);
      setConnectionStatus('OFFLINE');
      setIsConnected(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView 
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>Garden Bot</Text>
              <Text style={styles.headerSubtitle}>MONITORAMENTO INTELIGENTE</Text>
            </View>
            <View style={styles.connectionBadge}>
              <View style={[styles.statusDot, isConnected && styles.statusDotActive]} />
              <Text style={[styles.connectionText, isConnected && styles.connectionTextActive]}>
                {connectionStatus}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
        </View>

        {/* Sensores */}
        <Animated.View style={[styles.section, { opacity: fadeAnim }]}>
          <Text style={styles.sectionTitle}>DADOS EM TEMPO REAL</Text>
          <View style={styles.grid}>
            <View style={styles.sensorCard}>
              <Text style={styles.cardLabel}>UMIDADE</Text>
              <View style={styles.cardValueContainer}>
                <Text style={styles.cardValue}>{solo}</Text>
                <Text style={styles.cardUnit}>%</Text>
              </View>
              <Text style={styles.cardSubtitle}>Solo</Text>
            </View>
            
            <View style={styles.sensorCard}>
              <Text style={styles.cardLabel}>TEMPERATURA</Text>
              <View style={styles.cardValueContainer}>
                <Text style={styles.cardValue}>{temp}</Text>
                <Text style={styles.cardUnit}>°C</Text>
              </View>
              <Text style={styles.cardSubtitle}>Ambiente</Text>
            </View>
          </View>
        </Animated.View>

        {/* Controle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>CONTROLE</Text>
          <View style={styles.controlCard}>
            <View style={styles.controlHeader}>
              <Text style={styles.controlLabel}>STATUS DA BOMBA</Text>
              <View style={[styles.bombaIndicator, bombaLigada && styles.bombaIndicatorActive]} />
            </View>
            <Text style={styles.bombaStatus}>{bomba}</Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={[styles.button, styles.buttonPrimary]}
                onPress={() => controlarBomba('ligar')}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonPrimaryText}>LIGAR</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.buttonSecondary]}
                onPress={() => controlarBomba('desligar')}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonSecondaryText}>DESLIGAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.divider} />
          <Text style={styles.footerText}>GARDEN BOT © 2025</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
  header: {
    marginBottom: 48,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: '200',
    color: colors.textPrimary,
    letterSpacing: -1,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: 1.5,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
  },
  statusDotActive: {
    backgroundColor: colors.white,
  },
  connectionText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  connectionTextActive: {
    color: colors.white,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  section: {
    marginBottom: 48,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
    letterSpacing: 2,
    marginBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    gap: 16,
  },
  sensorCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 16,
    padding: 20,
  },
  cardLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
    letterSpacing: 1.5,
    marginBottom: 24,
  },
  cardValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 44,
    fontWeight: '200',
    color: colors.textPrimary,
    letterSpacing: -1,
  },
  cardUnit: {
    fontSize: 28,
    fontWeight: '200',
    color: colors.textSecondary,
    marginLeft: 2,
  },
  cardSubtitle: {
    fontSize: 10,
    color: colors.textTertiary,
  },
  controlCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 16,
    padding: 24,
  },
  controlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  controlLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    letterSpacing: 1.2,
  },
  bombaIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.textTertiary,
  },
  bombaIndicatorActive: {
    backgroundColor: colors.white,
  },
  bombaStatus: {
    fontSize: 20,
    fontWeight: '300',
    color: colors.textPrimary,
    marginBottom: 24,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: {
    backgroundColor: colors.btnPrimary,
  },
  buttonPrimaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.bg,
    letterSpacing: 1.2,
  },
  buttonSecondary: {
    backgroundColor: colors.btnSecondary,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
    gap: 24,
  },
  footerText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
    letterSpacing: 2,
  },
});