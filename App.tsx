import React, { useState } from "react";
import { useTelemetryReceiver } from "./src/services/useTelemetryReceiver";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type Tab = "drive" | "connect" | "vehicle";

const COLORS = {
  bg: "#090B0A",
  surface: "#121714",
  surfaceRaised: "#19211C",
  border: "#26332B",
  text: "#F1F5F0",
  muted: "#849188",
  accent: "#C8FF4D",
  accentDark: "#243315",
  orange: "#FFB454",
};

function MetricCard({
  label,
  value,
  unit,
  detail,
  wide = false,
}: {
  label: string;
  value: string;
  unit: string;
  detail: string;
  wide?: boolean;
}) {
  return (
    <View style={[styles.metricCard, wide && styles.metricWide]}>
      <View style={styles.metricTop}>
        <Text style={styles.metricLabel}>{label}</Text>
        <View style={styles.metricDot} />
      </View>
      <View style={styles.metricValueRow}>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricUnit}>{unit}</Text>
      </View>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

function Header({ connected }: { connected: boolean }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.eyebrow}>GARAGE <Text style={styles.eyebrowAccent}>LINK</Text></Text>
        <Text style={styles.headerTitle}>Мой автомобиль</Text>
      </View>
      <View style={styles.connectionPill}>
        <View style={[styles.statusDot, connected && styles.statusDotOn]} />
        <Text style={styles.connectionText}>{connected ? "ONLINE" : "OFFLINE"}</Text>
      </View>
    </View>
  );
}

function Dashboard({ connected, onConnect, packet }: { connected: boolean; onConnect: () => void; packet: ReturnType<typeof useTelemetryReceiver>["packet"] }) {
  const signals = packet?.signals;
  return (
    <>
      <View style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroKicker}>ТЕКУЩИЙ СТАТУС</Text>
            <Text style={styles.heroTitle}>{connected ? "На связи" : "Ожидание подключения"}</Text>
            <Text style={styles.heroSubtitle}>
              {connected ? "Данные поступают по локальной сети" : "Подключите магнитолу через Wi-Fi"}
            </Text>
          </View>
          <View style={styles.carMark}>
            <Text style={styles.carMarkText}>GL</Text>
          </View>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroBottom}>
          <View>
            <Text style={styles.heroMetaLabel}>АВТОМОБИЛЬ</Text>
            <Text style={styles.heroMetaValue}>Skoda Octavia A5</Text>
          </View>
          <TouchableOpacity style={styles.heroButton} onPress={onConnect} activeOpacity={0.8}>
            <Text style={styles.heroButtonText}>{connected ? "Подключено" : "Подключить"}</Text>
            <Text style={styles.heroButtonArrow}>↗</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Показатели</Text>
        <Text style={styles.liveLabel}>{connected ? "● LIVE DATA" : "NO DATA"}</Text>
      </View>
      <View style={styles.metricsGrid}>
        <MetricCard label="СКОРОСТЬ" value={connected && signals?.speedKph !== undefined ? String(Math.round(signals.speedKph)) : "—"} unit="км/ч" detail="Текущая скорость" />
        <MetricCard label="ОБОРОТЫ" value={connected && signals?.rpm !== undefined ? (signals.rpm / 1000).toFixed(2) : "—"} unit="тыс. об/мин" detail="Двигатель" />
        <MetricCard label="ТЕМПЕРАТУРА" value={connected && signals?.coolantC !== undefined ? String(Math.round(signals.coolantC)) : "—"} unit="°C" detail="Охлаждающая жидкость" />
        <MetricCard label="НАПРЯЖЕНИЕ" value={connected && signals?.batteryV !== undefined ? signals.batteryV.toFixed(1) : "—"} unit="В" detail="Бортовая сеть" />
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Состояние систем</Text>
        <Text style={styles.demoLabel}>РЕАЛЬНЫЕ ДАННЫЕ</Text>
      </View>
      <View style={styles.systemCard}>
        <View style={styles.systemRow}>
          <View style={styles.systemIcon}><Text style={styles.systemIconText}>⌁</Text></View>
          <View style={styles.systemCopy}>
            <Text style={styles.systemTitle}>Двигатель</Text>
            <Text style={styles.systemSub}>{connected ? (signals?.dtcCodes?.length ? `Ошибки: ${signals.dtcCodes.join(", ")}` : "Данные получены") : "Нет данных"}</Text>
          </View>
          <Text style={[styles.systemValue, connected && styles.goodText]}>{connected ? "ONLINE" : "—"}</Text>
        </View>
        <View style={styles.systemDivider} />
        <View style={styles.systemRow}>
          <View style={styles.systemIcon}><Text style={styles.systemIconText}>ϟ</Text></View>
          <View style={styles.systemCopy}>
            <Text style={styles.systemTitle}>Аккумулятор</Text>
            <Text style={styles.systemSub}>{connected ? "Получено от магнитолы" : "Нет данных"}</Text>
          </View>
          <Text style={[styles.systemValue, connected && styles.goodText]}>{connected && signals?.batteryV !== undefined ? `${signals.batteryV.toFixed(1)} В` : "—"}</Text>
        </View>
      </View>
      <Text style={styles.disclaimer}>Показаны только параметры, фактически полученные от магнитолы. Отсутствующие сигналы отображаются прочерком.</Text>
    </>
  );
}

function ConnectScreen({ receiver }: { receiver: ReturnType<typeof useTelemetryReceiver> }) {
  return (
    <View style={styles.connectPage}>
      <View style={styles.connectIcon}><Text style={styles.connectIconText}>⌁</Text></View>
      <Text style={styles.connectTitle}>Соедини устройства</Text>
      <View style={styles.profileCard}>
        <Text style={styles.profileLabel}>ПРИЁМНИК</Text>
        <Text style={styles.profileValue}>{receiver.state === "ready" ? "Запущен · TCP 8765" : receiver.state === "error" ? "Ошибка запуска" : "Запускается..."}</Text>
        <Text style={styles.profileLabel}>АДРЕС ТЕЛЕФОНА</Text>
        <Text selectable style={styles.profileValue}>{receiver.ipAddress ? `${receiver.ipAddress}:${receiver.port}` : "IP не определён — подключи телефон к точке доступа"}</Text>
        <Text style={styles.profileLabel}>КЛЮЧ ПОДКЛЮЧЕНИЯ</Text>
        <Text selectable style={styles.profileValue}>{receiver.token || "Генерируется..."}</Text>
        {receiver.error ? <Text style={styles.stepDescription}>{receiver.error}</Text> : null}
        <Text style={styles.stepDescription}>Клиент магнитолы должен отправлять JSON-пакеты с этим ключом, по одному пакету на строку.</Text>
      </View>
      <Text style={styles.connectDescription}>Телефон создаёт Wi-Fi сеть. Магнитола подключается к ней и передаёт данные автомобиля напрямую — без интернета и облака.</Text>
      <View style={styles.stepsCard}>
        {[
          ["01", "Включи точку доступа", "В настройках телефона активируй мобильную точку доступа Wi-Fi."],
          ["02", "Подключи магнитолу", "Выбери Wi-Fi сеть телефона на Android-магнитоле."],
          ["03", "Настрой клиент магнитолы", "Укажи IP и порт 8765 с этого экрана, затем введи ключ подключения."],
        ].map(([number, title, description]) => (
          <View style={styles.stepRow} key={number}>
            <Text style={styles.stepNumber}>{number}</Text>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>{title}</Text>
              <Text style={styles.stepDescription}>{description}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Локальное соединение</Text>
        <Text style={styles.infoText}>Данные остаются между телефоном и магнитолой. SIM-карта и мобильный интернет не требуются.</Text>
      </View>
      <Text style={styles.disclaimer}>Передача CAN-команд не предусмотрена. Приложение предназначено только для чтения телеметрии.</Text>
    </View>
  );
}

function VehicleScreen() {
  return (
    <View style={styles.connectPage}>
      <Text style={styles.eyebrow}>GARAGE <Text style={styles.eyebrowAccent}>PROFILE</Text></Text>
      <Text style={styles.connectTitle}>Мой автомобиль</Text>
      <Text style={styles.connectDescription}>Профиль автомобиля и параметры подключения.</Text>
      <View style={styles.profileCard}>
        <Text style={styles.profileLabel}>МАРКА И МОДЕЛЬ</Text>
        <Text style={styles.profileValue}>Skoda Octavia A5</Text>
        <View style={styles.systemDivider} />
        <Text style={styles.profileLabel}>ПОДКЛЮЧЕНИЕ</Text>
        <Text style={styles.profileValue}>Wi-Fi · локальная сеть</Text>
        <View style={styles.systemDivider} />
        <Text style={styles.profileLabel}>ИСТОЧНИК ДАННЫХ</Text>
        <Text style={styles.profileValue}>CAN / OBD-II через магнитолу</Text>
      </View>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Совместимость зависит от CAN-декодера</Text>
        <Text style={styles.infoText}>Список доступных параметров определяет декодер и приложение на магнитоле. Сам факт поддержки CANBUS не гарантирует открытый API для сторонних приложений.</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("drive");
  const receiver = useTelemetryReceiver();
  const connected = receiver.connected;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      <View style={styles.app}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Header connected={connected} />
          {tab === "drive" && <Dashboard connected={connected} onConnect={() => setTab("connect")} packet={receiver.packet} />}
          {tab === "connect" && <ConnectScreen receiver={receiver} />}
          {tab === "vehicle" && <VehicleScreen />}
        </ScrollView>
        <View style={styles.tabBar}>
          <TabButton label="Обзор" symbol="◫" active={tab === "drive"} onPress={() => setTab("drive")} />
          <TabButton label="Wi-Fi" symbol="⌁" active={tab === "connect"} onPress={() => setTab("connect")} />
          <TabButton label="Авто" symbol="◇" active={tab === "vehicle"} onPress={() => setTab("vehicle")} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, symbol, active, onPress }: { label: string; symbol: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.tabButton} onPress={onPress} activeOpacity={0.7}>
      <Text style={[styles.tabSymbol, active && styles.tabActive]}>{symbol}</Text>
      <Text style={[styles.tabLabel, active && styles.tabActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  app: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  eyebrow: { color: COLORS.text, fontSize: 11, letterSpacing: 3.2, fontWeight: "900" },
  eyebrowAccent: { color: COLORS.accent },
  headerTitle: { color: COLORS.text, fontSize: 23, fontWeight: "800", marginTop: 7, letterSpacing: -0.7 },
  connectionPill: { flexDirection: "row", alignItems: "center", gap: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 30, paddingHorizontal: 11, paddingVertical: 8 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.orange },
  statusDotOn: { backgroundColor: COLORS.accent },
  connectionText: { color: COLORS.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1.2 },
  heroCard: { backgroundColor: COLORS.surfaceRaised, borderRadius: 24, padding: 20, overflow: "hidden", borderWidth: 1, borderColor: "#34432F" },
  heroGlow: { position: "absolute", width: 190, height: 190, borderRadius: 100, backgroundColor: "#293B1B", opacity: 0.55, right: -65, top: -90 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroKicker: { color: COLORS.accent, fontSize: 9, letterSpacing: 1.8, fontWeight: "900" },
  heroTitle: { color: COLORS.text, fontSize: 22, fontWeight: "800", marginTop: 10, letterSpacing: -0.5 },
  heroSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 6 },
  carMark: { width: 48, height: 48, borderRadius: 16, backgroundColor: "#293B1B", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#506D32" },
  carMarkText: { color: COLORS.accent, fontSize: 16, fontWeight: "900", letterSpacing: 1 },
  heroDivider: { height: 1, backgroundColor: "#34432F", marginVertical: 19 },
  heroBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroMetaLabel: { color: COLORS.muted, fontSize: 8, letterSpacing: 1.4, fontWeight: "800" },
  heroMetaValue: { color: COLORS.text, fontSize: 14, fontWeight: "700", marginTop: 5 },
  heroButton: { backgroundColor: COLORS.accent, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 11, flexDirection: "row", alignItems: "center", gap: 9 },
  heroButtonText: { color: "#10150B", fontSize: 11, fontWeight: "900" },
  heroButtonArrow: { color: "#10150B", fontSize: 14, fontWeight: "900" },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 27, marginBottom: 13 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: "800", letterSpacing: -0.3 },
  liveLabel: { color: COLORS.accent, fontSize: 8, letterSpacing: 1.1, fontWeight: "900" },
  demoLabel: { color: COLORS.muted, fontSize: 8, letterSpacing: 1, fontWeight: "800" },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricCard: { width: "48.2%", minHeight: 125, backgroundColor: COLORS.surface, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, padding: 14, justifyContent: "space-between" },
  metricWide: { width: "100%" },
  metricTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  metricLabel: { color: COLORS.muted, fontSize: 8, letterSpacing: 1.1, fontWeight: "900" },
  metricDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.accent },
  metricValueRow: { flexDirection: "row", alignItems: "baseline", gap: 5, marginTop: 15 },
  metricValue: { color: COLORS.text, fontSize: 30, fontWeight: "800", letterSpacing: -1.2 },
  metricUnit: { color: COLORS.muted, fontSize: 9, fontWeight: "600" },
  metricDetail: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  systemCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, paddingHorizontal: 15 },
  systemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14 },
  systemIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.surfaceRaised, alignItems: "center", justifyContent: "center" },
  systemIconText: { color: COLORS.accent, fontSize: 20, fontWeight: "700" },
  systemCopy: { flex: 1, marginLeft: 11 },
  systemTitle: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  systemSub: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  systemValue: { color: COLORS.muted, fontSize: 8, letterSpacing: 0.8, fontWeight: "900" },
  goodText: { color: COLORS.accent },
  systemDivider: { height: 1, backgroundColor: COLORS.border },
  disclaimer: { color: "#66736A", fontSize: 9, lineHeight: 15, marginTop: 15 },
  tabBar: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, paddingBottom: 8, backgroundColor: "#0D100E" },
  tabButton: { alignItems: "center", justifyContent: "center", minWidth: 70, gap: 4 },
  tabSymbol: { color: COLORS.muted, fontSize: 20 },
  tabLabel: { color: COLORS.muted, fontSize: 9, fontWeight: "700" },
  tabActive: { color: COLORS.accent },
  connectPage: { paddingTop: 9 },
  connectIcon: { width: 62, height: 62, borderRadius: 20, backgroundColor: COLORS.accentDark, borderWidth: 1, borderColor: "#506D32", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  connectIconText: { color: COLORS.accent, fontSize: 34 },
  connectTitle: { color: COLORS.text, fontSize: 25, fontWeight: "900", letterSpacing: -0.8, marginBottom: 9 },
  connectDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 19, marginBottom: 22 },
  stepsCard: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 16 },
  stepRow: { flexDirection: "row", paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  stepNumber: { color: COLORS.accent, fontSize: 11, fontWeight: "900", width: 35, paddingTop: 2 },
  stepCopy: { flex: 1 },
  stepTitle: { color: COLORS.text, fontSize: 12, fontWeight: "800" },
  stepDescription: { color: COLORS.muted, fontSize: 10, lineHeight: 16, marginTop: 5 },
  infoBox: { backgroundColor: "#171F14", borderWidth: 1, borderColor: "#35452B", borderRadius: 16, padding: 15, marginTop: 15 },
  infoTitle: { color: COLORS.accent, fontSize: 11, fontWeight: "800", marginBottom: 6 },
  infoText: { color: "#A5B09F", fontSize: 10, lineHeight: 16 },
  profileCard: { backgroundColor: COLORS.surface, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, padding: 17, marginTop: 7 },
  profileLabel: { color: COLORS.muted, fontSize: 8, letterSpacing: 1.3, fontWeight: "900", marginTop: 8 },
  profileValue: { color: COLORS.text, fontSize: 13, fontWeight: "700", marginTop: 7, marginBottom: 15 },
});
