import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
}

export default function HomeScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState(0);

  const [modalVisible, setModalVisible] = useState(false);
  const [inputTitle, setInputTitle] = useState("");
  const [inputAmount, setInputAmount] = useState("");

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    const total = transactions.reduce((acc, curr) => acc + curr.amount, 0);
    setBalance(total);
  }, [transactions]);

  const loadTransactions = async () => {
    try {
      const storedData = await AsyncStorage.getItem("transactions");
      if (storedData) setTransactions(JSON.parse(storedData));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async () => {
    if (!inputTitle || !inputAmount) {
      Alert.alert("Error", "Mohon isi judul dan nominal!");
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      title: inputTitle,
      amount: parseFloat(inputAmount),
      date: new Date().toLocaleDateString("id-ID"),
    };

    const updatedTransactions = [newTransaction, ...transactions];
    setTransactions(updatedTransactions);

    try {
      await AsyncStorage.setItem(
        "transactions",
        JSON.stringify(updatedTransactions)
      );
      setInputTitle("");
      setInputAmount("");
      setModalVisible(false);
    } catch (e) {
      Alert.alert("Gagal menyimpan data");
    }
  };

  const confirmDelete = (id: string) => {
    Alert.alert("Hapus Transaksi", "Yakin mau hapus data ini?", [
      {
        text: "Batal",
        style: "cancel",
      },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => deleteTransaction(id),
      },
    ]);
  };

  const deleteTransaction = async (id: string) => {
    const updatedTransactions = transactions.filter((t) => t.id !== id);
    setTransactions(updatedTransactions);
    await AsyncStorage.setItem(
      "transactions",
      JSON.stringify(updatedTransactions)
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Halo, Bos!</Text>
          <Text style={styles.subGreeting}>Pengeluaran hari ini aman?</Text>
        </View>

        {/* Card Saldo */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Pengeluaran</Text>
          <Text style={styles.cardAmount}>
            Rp {balance.toLocaleString("id-ID")}
          </Text>
        </View>

        {/* Tombol Tambah */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Catat Pengeluaran</Text>
        </TouchableOpacity>

        {/* List Transaksi */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Riwayat Terakhir</Text>

          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Belum ada data.</Text>
            </View>
          ) : (
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={styles.transactionItem}>
                  {/* Info Transaksi */}
                  <View style={styles.itemLeft}>
                    <View style={styles.iconContainer}>
                      <Ionicons name="cart-outline" size={20} color="#007AFF" />
                    </View>
                    <View>
                      <Text style={styles.itemTitle}>{item.title}</Text>
                      <Text style={styles.itemDate}>{item.date}</Text>
                    </View>
                  </View>

                  {/* Nominal & Tombol Hapus */}
                  <View style={styles.itemRight}>
                    <Text style={styles.itemAmount}>
                      Rp {item.amount.toLocaleString("id-ID")}
                    </Text>

                    {/* TOMBOL DELETE BARU */}
                    <TouchableOpacity
                      onPress={() => confirmDelete(item.id)}
                      style={styles.deleteButton}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color="#FF3B30"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      </View>

      {/* Modal Input Tetap Sama */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Catat Pengeluaran</Text>
            <Text style={styles.label}>Untuk apa?</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: Kopi Kenangan"
              value={inputTitle}
              onChangeText={setInputTitle}
            />
            <Text style={styles.label}>Berapa?</Text>
            <TextInput
              style={styles.input}
              placeholder="20000"
              keyboardType="numeric"
              value={inputAmount}
              onChangeText={setInputAmount}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.btn, styles.btnCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnTextCancel}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnSave]}
                onPress={handleSave}
              >
                <Text style={styles.btnTextSave}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  contentContainer: { flex: 1, padding: 20 },
  header: { marginTop: 10, marginBottom: 20 },
  greeting: { fontSize: 28, fontWeight: "bold", color: "#000" },
  subGreeting: { fontSize: 16, color: "#8E8E93" },
  card: {
    backgroundColor: "#007AFF",
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#007AFF",
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  cardLabel: { color: "rgba(255,255,255,0.8)", fontSize: 14, marginBottom: 8 },
  cardAmount: { color: "#fff", fontSize: 32, fontWeight: "bold" },
  addButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  addButtonText: { color: "#007AFF", fontWeight: "600", fontSize: 16 },
  recentSection: { flex: 1 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#1C1C1E",
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#C7C7CC",
    borderRadius: 12,
  },
  emptyText: { color: "#8E8E93" },

  transactionItem: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  itemLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconContainer: {
    width: 40,
    height: 40,
    backgroundColor: "#F2F2F7",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: { fontSize: 16, fontWeight: "600", color: "#000" },
  itemDate: { fontSize: 12, color: "#8E8E93" },

  itemRight: { alignItems: "flex-end", gap: 4 },
  itemAmount: { fontSize: 16, fontWeight: "bold", color: "#1C1C1E" },
  deleteButton: {
    padding: 4,
    marginTop: 4,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: { backgroundColor: "#fff", borderRadius: 24, padding: 24 },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#333" },
  input: {
    backgroundColor: "#F2F2F7",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  modalButtons: { flexDirection: "row", gap: 12, marginTop: 10 },
  btn: { flex: 1, padding: 14, borderRadius: 12, alignItems: "center" },
  btnCancel: { backgroundColor: "#F2F2F7" },
  btnSave: { backgroundColor: "#007AFF" },
  btnTextCancel: { color: "#007AFF", fontWeight: "600" },
  btnTextSave: { color: "#fff", fontWeight: "600" },
});
