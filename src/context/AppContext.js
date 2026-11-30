import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { apiClient, setAuthToken } from '../config/api';
import { isSupabaseClientConfigured, supabase } from '../config/supabase';
import {
  MOCK_BIOMETRIC,
  MOCK_INTERVENTIONS,
  MOCK_PEER_MATCH,
  MOCK_USER,
} from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // ─── Auth state ─────────────────────────────────────────────────────────────
  const [user, setUser]               = useState(null);
  const [authToken, setToken]         = useState(null);
  const [isAuthenticated, setIsAuth]  = useState(false);

  // ─── Biometric / app state ───────────────────────────────────────────────────
  const [biometric, setBiometric]           = useState(MOCK_BIOMETRIC);
  const [interventions, setInterventions]   = useState(MOCK_INTERVENTIONS);
  const [journals, setJournals]             = useState([]);
  const [peerMatch, setPeerMatch]           = useState(MOCK_PEER_MATCH);
  const [peerSessionId, setPeerSessionId]   = useState(null);
  const [hasStressAlert, setHasStressAlert] = useState(false);
  const [backendConnected, setBackendConnected] = useState(false);

  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  // ─── Supabase Realtime ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseClientConfigured || !supabase || !user?.id) return undefined;

    const channel = supabase
      .channel('swarasa-biometrics')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'biometric_logs',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new;
          setBiometric(next);
          if (next.stress_status === 'Stres') setHasStressAlert(true);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user?.id]);

  // ─── Load data once logged in ────────────────────────────────────────────────
  async function _loadAppData() {
    try {
      const [bioRes, intRes, jrnRes] = await Promise.all([
        apiClient.get('/biometrics/latest'),
        apiClient.get('/interventions'),
        apiClient.get('/journals'),
      ]);
      if (!mounted.current) return;
      if (bioRes.data?.latest)           setBiometric(bioRes.data.latest);
      if (intRes.data?.interventions)    setInterventions(intRes.data.interventions);
      if (jrnRes.data?.journals)         setJournals(jrnRes.data.journals);
    } catch {
      // Keep mock data on error
    }
  }

  // ─── Auth actions ────────────────────────────────────────────────────────────
  /**
   * Login with email & password.
   * Falls back to demo account when backend unreachable.
   */
  async function login(email, password) {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      const { token, user: apiUser } = res.data;
      setAuthToken(token);
      setToken(token);
      const u = {
        ...MOCK_USER,
        ...apiUser,
        deviceName:    apiUser.device_name    || 'Aolon Watch',
        deviceBattery: apiUser.device_battery ?? 94,
        connected:     apiUser.google_fit_connected ?? true,
      };
      setUser(u);
      setIsAuth(true);
      setBackendConnected(true);
      await _loadAppData();
    } catch {
      // ── Offline / demo fallback ──────────────────────────────────────────────
      const demoEmails = ['devara@swarasa.id', 'demo@swarasa.id', 'test@swarasa.id'];
      if (demoEmails.includes(email.toLowerCase()) && password.length >= 6) {
        setUser({ ...MOCK_USER, email });
        setIsAuth(true);
        setBackendConnected(false);
      } else {
        throw new Error('Email atau password salah. Gunakan akun demo: devara@swarasa.id / swarasa123');
      }
    }
  }

  /**
   * Register new account.
   * Falls back to creating a local demo session when backend unreachable.
   */
  async function register(name, email, password) {
    try {
      const res = await apiClient.post('/auth/register', { name, email, password });
      const { token, user: apiUser } = res.data;
      setAuthToken(token);
      setToken(token);
      const u = {
        ...MOCK_USER,
        ...apiUser,
        name,
        email,
        deviceName:    'Aolon Watch',
        deviceBattery: 94,
        connected:     false,
      };
      setUser(u);
      setIsAuth(true);
      setBackendConnected(true);
    } catch {
      // ── Offline demo session ─────────────────────────────────────────────────
      setUser({ ...MOCK_USER, name, email });
      setIsAuth(true);
      setBackendConnected(false);
    }
  }

  /**
   * Logout — clear all auth state.
   */
  function logout() {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setIsAuth(false);
    setBackendConnected(false);
    setBiometric(MOCK_BIOMETRIC);
    setJournals([]);
  }

  // ─── Watch actions ───────────────────────────────────────────────────────────
  async function syncWatchNow(simulateSpike = false) {
    const payload = simulateSpike
      ? { bpmSamples: [104, 108, 102], hrvSdnn: 28, contextNote: 'Lonjakan stres terdeteksi' }
      : { bpmSamples: [67, 68, 70, 68], hrvSdnn: 48 };

    if (backendConnected) {
      const res = await apiClient.post('/biometrics/sync', payload);
      setBiometric(res.data.log);
      if (res.data.triggerIntervention) setHasStressAlert(true);
      return res.data;
    }

    const fallbackLog = simulateSpike
      ? { bpm: 105, hrv_sdnn: 28, hrv_rmssd: 25, stress_score: 88, stress_status: 'Stres', confidence: 98 }
      : MOCK_BIOMETRIC;
    setBiometric(fallbackLog);
    if (simulateSpike) setHasStressAlert(true);
    return { log: fallbackLog, triggerIntervention: simulateSpike };
  }

  async function calibrateWatch({ baselineBpm = 72, baselineHrvMs = 52, breathRateRpm = 14 }) {
    if (backendConnected) {
      await apiClient.post('/biometrics/calibrate', { baselineBpm, baselineHrvMs, breathRateRpm });
    }
    setUser((prev) => ({
      ...prev,
      baseline_bpm: baselineBpm,
      baseline_hrv_ms: baselineHrvMs,
      breath_rate_rpm: breathRateRpm,
    }));
  }

  // ─── Journal actions ─────────────────────────────────────────────────────────
  async function addJournalEntry({ moodLabel, moodScore, note }) {
    if (backendConnected) {
      const res = await apiClient.post('/journals', { moodLabel, moodScore, note });
      setJournals((prev) => [res.data.journal, ...prev]);
      return res.data.journal;
    }
    const entry = {
      id: `jrn-${Date.now()}`,
      mood_label: moodLabel,
      mood_score: moodScore,
      note,
      created_at: new Date().toISOString(),
    };
    setJournals((prev) => [entry, ...prev]);
    return entry;
  }

  // ─── Peer actions ────────────────────────────────────────────────────────────
  async function findNewPeerMatch(excludeIds = []) {
    if (backendConnected) {
      const res = await apiClient.post('/peer/match', { excludeIds });
      setPeerMatch(res.data.match);
      setPeerSessionId(res.data.session.id);
      return res.data;
    }

    const alt =
      peerMatch.id === 'peer-hari-wiguna'
        ? {
            id: 'peer-sinta-pratama',
            alias: 'Sinta Pratama',
            breathRateRpm: 15,
            similarityScore: 91,
            stressLevel: 'Sedang',
            topic: 'Kecemasan Akademik & Skripsi',
            sharedInterests: ['Journaling', 'Mindfulness', 'Mahasiswa/Pekerja'],
            online: true,
          }
        : MOCK_PEER_MATCH;
    setPeerMatch(alt);
    return { match: alt, session: { id: `demo-${alt.id}` } };
  }

  // ─── Intervention actions ────────────────────────────────────────────────────
  async function completeInterventionSession({ interventionId, feelsBetter }) {
    setHasStressAlert(false);
    if (backendConnected) {
      const res = await apiClient.post('/interventions/complete', {
        interventionId,
        feelsBetter,
        postBpm: feelsBetter ? 74 : 84,
        postHrvSdnn: feelsBetter ? 50 : 38,
      });
      setBiometric(res.data.postBiometric);
      return res.data;
    }
    setBiometric({
      ...MOCK_BIOMETRIC,
      bpm: feelsBetter ? 74 : 84,
      hrv_sdnn: feelsBetter ? 50 : 38,
      stress_status: feelsBetter ? 'Rileks' : 'Waspada',
      stress_score: feelsBetter ? 22 : 48,
    });
    return { recommendPeerSupport: !feelsBetter };
  }

  return (
    <AppContext.Provider
      value={{
        // Auth
        user,
        authToken,
        isAuthenticated,
        login,
        register,
        logout,
        // Data
        biometric,
        interventions,
        journals,
        peerMatch,
        peerSessionId,
        hasStressAlert,
        backendConnected,
        // Actions
        setHasStressAlert,
        syncWatchNow,
        calibrateWatch,
        addJournalEntry,
        findNewPeerMatch,
        completeInterventionSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
