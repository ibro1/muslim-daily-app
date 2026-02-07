import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Moon, Sun, MapPin, Loader, RotateCcw } from 'lucide-react-native';
import { format } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ADHKAR_LIST = [
  { id: 1, text: "SubhanAllah", translation: "Glory be to Allah", target: 33 },
  { id: 2, text: "Alhamdulillah", translation: "Praise be to Allah", target: 33 },
  { id: 3, text: "Allahu Akbar", translation: "Allah is the Greatest", target: 34 },
  { id: 4, text: "La ilaha illallah", translation: "There is no god but Allah", target: 100 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('prayer');
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nextPrayer, setNextPrayer] = useState('');
  const [counts, setCounts] = useState({});
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    loadSettings();
    fetchPrayerTimes();
  }, []);

  const loadSettings = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme === 'dark') setIsDarkMode(true);
    } catch (e) {
      console.log(e);
    }
  };

  const toggleDarkMode = async () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    await AsyncStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const fetchPrayerTimes = async () => {
    try {
      const date = new Date();
      const response = await fetch(
        `https://api.aladhan.com/v1/timingsByCity/${format(date, 'dd-MM-yyyy')}?city=Abuja&country=Nigeria&method=2`
      );
      const data = await response.json();
      if (data.data && data.data.timings) {
        setPrayerTimes(data.data.timings);
        calculateNextPrayer(data.data.timings);
      }
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateNextPrayer = (timings) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    let next = 'Fajr';

    for (const prayer of prayers) {
      const [hours, minutes] = timings[prayer].split(':').map(Number);
      const prayerTime = hours * 60 + minutes;
      if (prayerTime > currentTime) {
        next = prayer;
        break;
      }
    }
    setNextPrayer(next);
  };

  const handleCount = (id) => {
    setCounts(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const resetCount = (id) => {
    setCounts(prev => ({
      ...prev,
      [id]: 0
    }));
  };

  const theme = {
    bg: isDarkMode ? '#0F172A' : '#F8FAFC',
    text: isDarkMode ? '#FFFFFF' : '#0F172A',
    textSecondary: isDarkMode ? '#94A3B8' : '#64748B',
    card: isDarkMode ? '#1E293B' : '#FFFFFF',
    border: isDarkMode ? '#334155' : '#E2E8F0',
    headerBg: isDarkMode ? '#1E293B' : '#F1F5F9', // Subtle header background
    primary: '#2BBECC',
    headerText: isDarkMode ? '#FFFFFF' : '#0F172A',
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, { color: theme.headerText }]}>Muslim Daily</Text>
            <View style={styles.locationContainer}>
              <MapPin size={14} color={theme.primary} />
              <Text style={[styles.locationText, { color: theme.textSecondary }]}> Abuja, Nigeria</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={toggleDarkMode}
            style={[styles.themeBtn, { backgroundColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
          >
            {isDarkMode ? <Sun size={20} color="#FACC15" /> : <Moon size={20} color="#475569" />}
          </TouchableOpacity>
        </View>

        {/* Tab Switcher */}
        <View style={[styles.tabContainer, { backgroundColor: theme.headerBg }]}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'prayer' && { backgroundColor: theme.primary, shadowColor: theme.primary }]}
            onPress={() => setActiveTab('prayer')}
          >
            <Text style={[styles.tabText, { color: activeTab === 'prayer' ? '#FFF' : theme.textSecondary }]}>Prayer Times</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'adhkar' && { backgroundColor: theme.primary, shadowColor: theme.primary }]}
            onPress={() => setActiveTab('adhkar')}
          >
            <Text style={[styles.tabText, { color: activeTab === 'adhkar' ? '#FFF' : theme.textSecondary }]}>Adhkar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'prayer' && (
          <View style={styles.section}>
            {/* Hero Card */}
            <View style={[styles.heroCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.heroLabel, { color: theme.textSecondary }]}>NEXT PRAYER</Text>
              <Text style={[styles.heroTime, { color: theme.primary }]}>{nextPrayer}</Text>
              <View style={[styles.heroBadge, { backgroundColor: isDarkMode ? '#334155' : '#F1F5F9' }]}>
                <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  {prayerTimes ? prayerTimes[nextPrayer] : '--:--'}
                </Text>
              </View>
            </View>

            {/* Prayer List */}
            {loading ? (
              <Loader size={32} color={theme.primary} style={{ alignSelf: 'center', marginTop: 40 }} />
            ) : prayerTimes ? (
              ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((prayer) => (
                <View 
                  key={prayer} 
                  style={[
                    styles.prayerItem, 
                    { 
                      backgroundColor: prayer === nextPrayer ? (isDarkMode ? 'rgba(43, 190, 204, 0.1)' : '#F0FDFA') : theme.card,
                      borderColor: prayer === nextPrayer ? theme.primary : theme.border 
                    }
                  ]}
                >
                  <View style={styles.prayerLeft}>
                    <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#334155' : '#F1F5F9' }]}>
                      {prayer === 'Sunrise' || prayer === 'Dhuhr' || prayer === 'Asr' ? (
                        <Sun size={18} color={theme.textSecondary} />
                      ) : (
                        <Moon size={18} color={theme.textSecondary} />
                      )}
                    </View>
                    <Text style={[styles.prayerName, { color: prayer === nextPrayer ? theme.primary : theme.textSecondary }]}>{prayer}</Text>
                  </View>
                  <Text style={[styles.prayerTime, { color: theme.text }]}>{prayerTimes[prayer]}</Text>
                </View>
              ))
            ) : null}
          </View>
        )}

        {activeTab === 'adhkar' && (
          <View style={styles.section}>
            {ADHKAR_LIST.map((dhikr) => {
              const count = counts[dhikr.id] || 0;
              const progress = Math.min((count / dhikr.target) * 100, 100);
              const isComplete = count >= dhikr.target;

              return (
                <View key={dhikr.id} style={[styles.adhkarCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  {/* Progress Bar */}
                  <View style={styles.progressContainer}>
                    <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: theme.primary }]} />
                  </View>

                  <View style={styles.adhkarHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.adhkarTitle, { color: theme.text }]}>{dhikr.text}</Text>
                      <Text style={[styles.adhkarTranslation, { color: theme.textSecondary }]}>{dhikr.translation}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.countText, { color: isComplete ? '#22C55E' : theme.primary }]}>{count}</Text>
                      <Text style={[styles.targetText, { color: theme.textSecondary }]}>TARGET: {dhikr.target}</Text>
                    </View>
                  </View>

                  <View style={styles.adhkarActions}>
                    <TouchableOpacity 
                      onPress={() => handleCount(dhikr.id)}
                      style={[styles.countBtn, { backgroundColor: theme.primary }]}
                    >
                      <Text style={styles.countBtnText}>Count</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => resetCount(dhikr.id)}
                      style={[styles.resetBtn, { backgroundColor: isDarkMode ? '#334155' : '#F1F5F9' }]}
                    >
                      <RotateCcw size={20} color={theme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    paddingTop: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  themeBtn: {
    padding: 10,
    borderRadius: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabText: {
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  section: {
    gap: 16,
  },
  heroCard: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  heroLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  heroTime: {
    fontSize: 48,
    fontWeight: '900',
    marginBottom: 12,
  },
  heroBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  prayerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  prayerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prayerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  prayerTime: {
    fontSize: 18,
    fontWeight: '700',
  },
  adhkarCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: 'transparent',
  },
  progressBar: {
    height: '100%',
  },
  adhkarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  adhkarTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  adhkarTranslation: {
    fontSize: 13,
    fontStyle: 'italic',
  },
  countText: {
    fontSize: 28,
    fontWeight: '800',
  },
  targetText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  adhkarActions: {
    flexDirection: 'row',
    gap: 12,
  },
  countBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: "#2BBECC",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  countBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  resetBtn: {
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
  },
});
