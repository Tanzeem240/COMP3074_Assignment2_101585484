import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Keyboard,
  DrawerLayoutAndroid,
  BackHandler,
  StatusBar,
} from 'react-native';

// ---------- Helper ----------
// Converts text to a number. Returns NaN if empty or not a valid number.
const toNumber = (text) => {
  const trimmed = text.trim();
  if (trimmed === '') return NaN;
  return Number(trimmed);
};

// ---------- One line of output ----------
function ResultRow({ label, value }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={styles.resultValue}>${value.toFixed(2)}</Text>
    </View>
  );
}

// ---------- Main screen ----------
function MainScreen({ onOpenAbout }) {
  const [hours, setHours] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const calculate = () => {
    Keyboard.dismiss();

    const h = toNumber(hours);
    const r = toNumber(hourlyRate);
    const t = toNumber(taxRate);

    if (isNaN(h) || isNaN(r) || isNaN(t)) {
      setError('Please enter valid numbers in all fields.');
      setResult(null);
      return;
    }
    if (h < 0 || r < 0 || t < 0) {
      setError('Values cannot be negative.');
      setResult(null);
      return;
    }
    if (t > 100) {
      setError('Tax rate must be between 0 and 100.');
      setResult(null);
      return;
    }

    let pay;
    let overtimePay;

    if (h <= 40) {
      pay = h * r;
      overtimePay = 0;
    } else {
      pay = 40 * r;
      overtimePay = (h - 40) * r * 1.5;
    }

    const totalPay = pay + overtimePay;
    const tax = pay * (t / 100); // tax rate entered as a percentage, e.g. 13 = 13%

    setError('');
    setResult({ pay, overtimePay, totalPay, tax });
  };

  const clearAll = () => {
    setHours('');
    setHourlyRate('');
    setTaxRate('');
    setResult(null);
    setError('');
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Enter Your Details</Text>

      <Text style={styles.label}>Number of hours worked</Text>
      <TextInput
        style={styles.input}
        value={hours}
        onChangeText={setHours}
        keyboardType="numeric"
        placeholder="e.g. 45"
      />

      <Text style={styles.label}>Hourly rate ($)</Text>
      <TextInput
        style={styles.input}
        value={hourlyRate}
        onChangeText={setHourlyRate}
        keyboardType="numeric"
        placeholder="e.g. 20"
      />

      <Text style={styles.label}>Tax rate (%)</Text>
      <TextInput
        style={styles.input}
        value={taxRate}
        onChangeText={setTaxRate}
        keyboardType="numeric"
        placeholder="e.g. 13"
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <View style={styles.buttonRow}>
        <Pressable style={styles.button} onPress={calculate}>
          <Text style={styles.buttonText}>Calculate</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.secondaryButton]}
          onPress={clearAll}
        >
          <Text style={styles.buttonText}>Clear</Text>
        </Pressable>
      </View>

      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>Results</Text>
          <ResultRow label="Pay" value={result.pay} />
          <ResultRow label="Overtime Pay" value={result.overtimePay} />
          <ResultRow label="Total Pay" value={result.totalPay} />
          <ResultRow label="Tax" value={result.tax} />
        </View>
      )}

      <Pressable
        style={[styles.button, styles.aboutButton]}
        onPress={onOpenAbout}
      >
        <Text style={styles.buttonText}>About</Text>
      </Pressable>
    </ScrollView>
  );
}

// ---------- About screen ----------
function AboutScreen({ onBack }) {
  return (
    <View style={styles.aboutContainer}>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Full Name</Text>
        <Text style={styles.cardValue}>Tanzeem Shaikh</Text>

        <Text style={styles.cardLabel}>Student ID</Text>
        <Text style={styles.cardValue}>101585484</Text>
      </View>

      <Pressable style={[styles.button, styles.backButton]} onPress={onBack}>
        <Text style={styles.buttonText}>Back to Calculator</Text>
      </Pressable>
    </View>
  );
}

// ---------- App: navigation drawer + screen switching ----------
export default function App() {
  // Which screen is showing: 'Main' or 'About'
  const [screen, setScreen] = useState('Main');

  // Reference to the drawer so we can open/close it from code
  const drawerRef = useRef(null);

  // Change screen and close the drawer
  const goTo = (name) => {
    setScreen(name);
    drawerRef.current?.closeDrawer();
  };

  // Android back button: on About, go back to Main instead of closing the app
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'About') {
        setScreen('Main');
        return true; // we handled it
      }
      return false; // let Android handle it (exit app)
    });
    return () => subscription.remove();
  }, [screen]);

  // What appears inside the slide-out drawer
  const drawerContent = (
    <View style={styles.drawer}>
      <Text style={styles.drawerTitle}>Menu</Text>

      <Pressable
        style={[styles.drawerItem, screen === 'Main' && styles.drawerItemActive]}
        onPress={() => goTo('Main')}
      >
        <Text style={styles.drawerItemText}>Pay Calculator</Text>
      </Pressable>

      <Pressable
        style={[styles.drawerItem, screen === 'About' && styles.drawerItemActive]}
        onPress={() => goTo('About')}
      >
        <Text style={styles.drawerItemText}>About</Text>
      </Pressable>
    </View>
  );

  return (
    <DrawerLayoutAndroid
      ref={drawerRef}
      drawerWidth={260}
      drawerPosition="left"
      renderNavigationView={() => drawerContent}
    >
      <StatusBar barStyle="light-content" />

      {/* Header bar with the ☰ menu button */}
      <View style={styles.header}>
        <Pressable onPress={() => drawerRef.current?.openDrawer()} hitSlop={12}>
          <Text style={styles.menuIcon}>☰</Text>
        </Pressable>
        <Text style={styles.headerTitle}>
          {screen === 'Main' ? 'Pay Calculator' : 'About'}
        </Text>
      </View>

      {/* Conditional rendering: show one screen based on state */}
      <View style={{ flex: 1 }}>
        {screen === 'Main' ? (
          <MainScreen onOpenAbout={() => setScreen('About')} />
        ) : (
          <AboutScreen onBack={() => setScreen('Main')} />
        )}
      </View>
    </DrawerLayoutAndroid>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e3a8a',
    paddingTop: (StatusBar.currentHeight || 0) + 12, // push below the status bar
    paddingBottom: 14,
    paddingHorizontal: 16,
  },
  menuIcon: { color: '#ffffff', fontSize: 26, marginRight: 16 },
  headerTitle: { color: '#ffffff', fontSize: 20, fontWeight: '600' },

  drawer: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: (StatusBar.currentHeight || 0) + 20,
    paddingHorizontal: 12,
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 16,
    marginLeft: 8,
  },
  drawerItem: { padding: 14, borderRadius: 8, marginBottom: 4 },
  drawerItemActive: { backgroundColor: '#dbeafe' },
  drawerItemText: { fontSize: 16, color: '#111827' },

  container: { padding: 20, backgroundColor: '#f3f4f6', flexGrow: 1 },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, color: '#111827' },
  label: { fontSize: 16, marginBottom: 6, color: '#374151' },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  error: { color: '#b91c1c', marginBottom: 12, fontSize: 15 },
  buttonRow: { flexDirection: 'row', gap: 12 },
  button: {
    flex: 1,
    backgroundColor: '#1e3a8a',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: { backgroundColor: '#6b7280' },
  aboutButton: { marginTop: 24, backgroundColor: '#0f766e', flex: 0 },
  backButton: { flex: 0 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  resultBox: {
    marginTop: 24,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  resultTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  resultLabel: { fontSize: 16, color: '#374151' },
  resultValue: { fontSize: 16, fontWeight: '600' },
  aboutContainer: { flex: 1, padding: 20, backgroundColor: '#f3f4f6', justifyContent: 'center' },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 24,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 24,
  },
  cardLabel: { fontSize: 14, color: '#6b7280', marginTop: 8 },
  cardValue: { fontSize: 22, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
});