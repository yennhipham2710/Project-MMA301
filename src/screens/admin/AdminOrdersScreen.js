import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
} from "react-native";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../../config/firebase";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

import {
  MaterialIcons,
  FontAwesome5,
  Ionicons,
} from "@expo/vector-icons";

const STATUS_OPTIONS = [
  {
    value: "pending",
    label: "Chờ xác nhận",
    color: COLORS.warning,
    icon: "schedule",
  },
  {
    value: "confirmed",
    label: "Đã xác nhận",
    color: COLORS.success,
    icon: "check-circle",
  },
  {
    value: "shipping",
    label: "Đang giao hàng",
    color: COLORS.info,
    icon: "local-shipping",
  },
  {
    value: "delivered",
    label: "Đã nhận hàng",
    color: COLORS.success,
    icon: "inventory",
  },
  {
    value: "cancelled",
    label: "Đã hủy",
    color: COLORS.danger,
    icon: "cancel",
  },
];

const getStatus = (v) =>
  STATUS_OPTIONS.find((s) => s.value === v) || STATUS_OPTIONS[0];

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelected] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);

      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setOrders(data);
    } catch (err) {
      console.error("fetchOrders:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId, status) => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status });

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );

      setSelected((prev) =>
        prev ? { ...prev, status } : null
      );
    } catch (err) {
      Alert.alert("Lỗi", err.message);
    }
  };

  const formatPrice = (n) => n?.toLocaleString("vi-VN") + "đ";

  const formatDate = (ts) => {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString("vi-VN");
  };

  const renderOrder = ({ item }) => {
    const st = getStatus(item.status);

    return (
      <TouchableOpacity
        style={S.card}
        onPress={() => setSelected(item)}
        activeOpacity={0.85}
      >
        <View style={S.cardTop}>
          <View>
            <Text style={S.orderId}>
              #{item.id.slice(-8).toUpperCase()}
            </Text>

            <Text style={S.orderMeta}>
              {item.userName || "Khách"}
            </Text>
          </View>

          <View style={S.statusWrap}>
            <MaterialIcons
              name={st.icon}
              size={16}
              color={st.color}
            />

            <Text style={[S.statusText, { color: st.color }]}>
              {st.label}
            </Text>
          </View>
        </View>

        <Text style={S.orderItems} numberOfLines={1}>
          {(item.items || [])
            .map((i) => `${i.name} ×${i.qty}`)
            .join(", ")}
        </Text>

        <View style={S.cardBottom}>
          <Text style={S.orderDate}>
            {formatDate(item.createdAt)}
          </Text>

          <Text style={S.orderTotal}>
            {formatPrice(item.total)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading)
    return (
      <View style={S.center}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );

  return (
    <View style={S.root}>
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchOrders();
            }}
            tintColor={COLORS.gold}
          />
        }
        ListHeaderComponent={
          <Text style={S.title}>
            Đơn hàng ({orders.length})
          </Text>
        }
        ListEmptyComponent={
          <View style={S.empty}>
            <MaterialIcons
              name="inventory"
              size={48}
              color={COLORS.textMuted}
            />
            <Text style={S.emptyText}>
              Chưa có đơn hàng
            </Text>
          </View>
        }
      />

      {/* MODAL DETAIL */}

      <Modal
        visible={!!selectedOrder}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        {selectedOrder && (
          <View style={S.modal}>
            <View style={S.modalHeader}>
              <TouchableOpacity
                onPress={() => setSelected(null)}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>

              <Text style={S.modalTitle}>
                Chi tiết đơn hàng
              </Text>

              <View style={{ width: 24 }} />
            </View>

            <ScrollView
              contentContainerStyle={{ padding: 20 }}
              showsVerticalScrollIndicator={false}
            >
              <Text style={S.detailId}>
                #{selectedOrder.id.slice(-8).toUpperCase()}
              </Text>

              <Text style={S.detailDate}>
                {formatDate(selectedOrder.createdAt)}
              </Text>

              <View style={S.infoCard}>
                <Text style={S.fieldLabel}>
                  KHÁCH HÀNG
                </Text>

                <Text style={S.customerName}>
                  {selectedOrder.userName || "—"}
                </Text>

                <Text style={S.customerEmail}>
                  {selectedOrder.userEmail || "—"}
                </Text>
              </View>

              <Text style={S.fieldLabel}>
                SẢN PHẨM
              </Text>

              {(selectedOrder.items || []).map((i, idx) => (
                <View key={idx} style={S.itemRow}>
                  <View style={S.productIcon}>
                    <FontAwesome5
                      name="tshirt"
                      size={16}
                      color={COLORS.gold}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={S.productName}>
                      {i.name}
                    </Text>

                    <Text style={S.productMeta}>
                      Size {i.size} · x{i.qty}
                    </Text>
                  </View>

                  <Text style={S.productPrice}>
                    {formatPrice(i.price * i.qty)}
                  </Text>
                </View>
              ))}

              <View style={S.totalCard}>
                <Text style={S.totalLabel}>
                  TỔNG CỘNG
                </Text>

                <Text style={S.totalValue}>
                  {formatPrice(selectedOrder.total)}
                </Text>
              </View>

              <Text style={[S.fieldLabel, { marginTop: 20 }]}>
                CẬP NHẬT TRẠNG THÁI
              </Text>

              {STATUS_OPTIONS.map((s) => (
                <TouchableOpacity
                  key={s.value}
                  style={[
                    S.statusOption,
                    selectedOrder.status === s.value &&
                      S.statusOptionActive,
                  ]}
                  onPress={() =>
                    updateStatus(selectedOrder.id, s.value)
                  }
                >
                  <View style={S.statusRow}>
                    <MaterialIcons
                      name={s.icon}
                      size={18}
                      color={s.color}
                    />

                    <Text
                      style={[
                        S.statusLabel,
                        { color: s.color },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </View>

                  {selectedOrder.status === s.value && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={s.color}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const S = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },

  title: {
    fontSize: SIZES.xl,
    fontWeight: "600",
    color: COLORS.dark,
    marginBottom: 16,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 10,
    ...SHADOW.sm,
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  orderId: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.dark,
  },

  orderMeta: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  statusWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  statusText: {
    fontSize: SIZES.sm,
    fontWeight: "600",
  },

  orderItems: {
    fontSize: SIZES.sm,
    color: COLORS.dark,
    marginBottom: 8,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  orderDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },

  orderTotal: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.gold,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  empty: {
    alignItems: "center",
    paddingTop: 60,
  },

  emptyText: {
    color: COLORS.textMuted,
    marginTop: 8,
  },

  modal: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 56,
    backgroundColor: COLORS.dark,
  },

  modalTitle: {
    fontSize: SIZES.lg,
    fontWeight: "600",
    color: COLORS.gold,
  },

  detailId: {
    fontSize: SIZES.xxl,
    fontWeight: "700",
    color: COLORS.dark,
  },

  detailDate: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: 20,
  },

  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 20,
    ...SHADOW.sm,
  },

  fieldLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    color: COLORS.textMuted,
    marginBottom: 10,
  },

  customerName: {
    fontSize: SIZES.lg,
    fontWeight: "600",
    color: COLORS.dark,
  },

  customerEmail: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
    ...SHADOW.sm,
  },

  productIcon: {
    width: 32,
    alignItems: "center",
  },

  productName: {
    fontSize: SIZES.md,
    fontWeight: "500",
    color: COLORS.dark,
  },

  productMeta: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
  },

  productPrice: {
    fontSize: SIZES.md,
    fontWeight: "700",
    color: COLORS.gold,
  },

  totalCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: COLORS.dark,
    borderRadius: RADIUS.md,
    padding: 16,
    marginVertical: 16,
  },

  totalLabel: {
    color: COLORS.textMuted,
  },

  totalValue: {
    fontSize: SIZES.xxl,
    fontWeight: "700",
    color: COLORS.gold,
  },

  statusOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 14,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
    ...SHADOW.sm,
  },

  statusOptionActive: {
    borderColor: COLORS.gold,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  statusLabel: {
    fontSize: SIZES.md,
    fontWeight: "600",
  },
});