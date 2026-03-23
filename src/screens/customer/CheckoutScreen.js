import React, { useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp } from "firebase/firestore";
import { db } from "../../config/firebase";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

const PAYMENT_METHODS = [
  { id: "cod",      icon: "cash-outline",         label: "Thanh toán khi nhận hàng", sub: "COD - Trả tiền mặt khi nhận" },
  { id: "banking",  icon: "card-outline",          label: "Chuyển khoản ngân hàng",  sub: "Chuyển khoản qua ngân hàng" },
  { id: "momo",     icon: "phone-portrait-outline", label: "Ví MoMo",                sub: "Thanh toán qua ví MoMo" },
  { id: "zalopay",  icon: "wallet-outline",         label: "ZaloPay",                sub: "Thanh toán qua ZaloPay" },
];

export default function CheckoutScreen({ navigation }) {
  const { cartItems, totalPrice, clearCart } = useCart();
  const { userProfile } = useAuth();

  const [name,        setName]        = useState(userProfile?.name || "");
  const [phone,       setPhone]       = useState(userProfile?.phone || "");
  const [address,     setAddress]     = useState("");
  const [ward,        setWard]        = useState("");
  const [district,    setDistrict]    = useState("");
  const [city,        setCity]        = useState("");
  const [note,        setNote]        = useState("");
  const [payment,     setPayment]     = useState("cod");
  const [loading,     setLoading]     = useState(false);

  const formatPrice = (n) => n?.toLocaleString("vi-VN") + "đ";

  const validate = () => {
    if (!name.trim())    { Alert.alert("Thiếu thông tin", "Vui lòng nhập họ và tên."); return false; }
    if (!phone.trim())   { Alert.alert("Thiếu thông tin", "Vui lòng nhập số điện thoại."); return false; }
    if (!address.trim()) { Alert.alert("Thiếu thông tin", "Vui lòng nhập số nhà / tên đường."); return false; }
    if (!district.trim()){ Alert.alert("Thiếu thông tin", "Vui lòng nhập quận / huyện."); return false; }
    if (!city.trim())    { Alert.alert("Thiếu thông tin", "Vui lòng nhập tỉnh / thành phố."); return false; }
    return true;
  };

  const handlePlaceOrder = () => {
    if (!validate()) return;
    const payLabel = PAYMENT_METHODS.find((p) => p.id === payment)?.label || payment;
    Alert.alert(
      "Xác nhận đặt hàng",
      `Tổng: ${formatPrice(totalPrice)}\nThanh toán: ${payLabel}\nBạn có muốn đặt hàng?`,
      [
        { text: "Hủy", style: "cancel" },
        { text: "Đặt hàng", onPress: placeOrder },
      ]
    );
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      const fullAddress = `${address}, ${ward ? ward + ", " : ""}${district}, ${city}`;
      await addDoc(collection(db, "orders"), {
        userId:    userProfile.uid,
        userName:  name,
        userEmail: userProfile.email,
        phone,
        address:   fullAddress,
        note:      note || "",
        paymentMethod: payment,
        items: cartItems.map((i) => ({
          productId: i.id,
          name:  i.name,
          price: i.price,
          qty:   i.qty,
          image: i.image,
          size:  i.selectedSize || "M",
        })),
        total:     totalPrice,
        status:    "pending",
        createdAt: serverTimestamp(),
      });

      await Promise.all(
        cartItems.map((i) =>
          updateDoc(doc(db, "products", i.id), { stock: increment(-i.qty) })
        )
      );

      clearCart();
      Alert.alert(
        "🎉 Đặt hàng thành công!",
        "Đơn hàng của bạn đang được xử lý.",
        [{ text: "Xem đơn hàng", onPress: () => navigation.navigate("Orders") }]
      );
    } catch (err) {
      Alert.alert("Lỗi", "Không thể đặt hàng. Thử lại sau.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={S.root} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={S.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.gold} />
          </TouchableOpacity>
          <Text style={S.headerTitle}>Thanh toán</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Order Summary */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>🛍️ Đơn hàng ({cartItems.length} sản phẩm)</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={S.orderItem}>
              <Text style={S.orderItemName} numberOfLines={1}>{item.name}</Text>
              <Text style={S.orderItemMeta}>Size: {item.selectedSize || "M"} × {item.qty}</Text>
              <Text style={S.orderItemPrice}>{formatPrice(item.price * item.qty)}</Text>
            </View>
          ))}
          <View style={S.divider} />
          <View style={S.totalRow}>
            <Text style={S.totalLabel}>Tổng cộng</Text>
            <Text style={S.totalValue}>{formatPrice(totalPrice)}</Text>
          </View>
        </View>

        {/* Shipping Address */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>📍 Địa chỉ giao hàng</Text>

          <Text style={S.inputLabel}>Họ và tên *</Text>
          <TextInput
            style={S.input}
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Văn A"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={S.inputLabel}>Số điện thoại *</Text>
          <TextInput
            style={S.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="0912 345 678"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={S.inputLabel}>Số nhà / Tên đường *</Text>
          <TextInput
            style={S.input}
            value={address}
            onChangeText={setAddress}
            placeholder="123 Đường Lê Lợi"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={S.inputLabel}>Phường / Xã</Text>
          <TextInput
            style={S.input}
            value={ward}
            onChangeText={setWard}
            placeholder="Phường Bến Nghé"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={S.inputLabel}>Quận / Huyện *</Text>
          <TextInput
            style={S.input}
            value={district}
            onChangeText={setDistrict}
            placeholder="Quận 1"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={S.inputLabel}>Tỉnh / Thành phố *</Text>
          <TextInput
            style={S.input}
            value={city}
            onChangeText={setCity}
            placeholder="TP. Hồ Chí Minh"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={S.inputLabel}>Ghi chú đơn hàng</Text>
          <TextInput
            style={[S.input, S.inputMulti]}
            value={note}
            onChangeText={setNote}
            placeholder="Giao giờ hành chính, gọi trước khi giao..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Payment Methods */}
        <View style={S.section}>
          <Text style={S.sectionTitle}>💳 Phương thức thanh toán</Text>
          {PAYMENT_METHODS.map((method) => {
            const selected = payment === method.id;
            return (
              <TouchableOpacity
                key={method.id}
                style={[S.paymentCard, selected && S.paymentCardActive]}
                onPress={() => setPayment(method.id)}
                activeOpacity={0.8}
              >
                <View style={[S.paymentIconBox, selected && S.paymentIconBoxActive]}>
                  <Ionicons
                    name={method.icon}
                    size={22}
                    color={selected ? COLORS.dark : COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[S.paymentLabel, selected && S.paymentLabelActive]}>
                    {method.label}
                  </Text>
                  <Text style={S.paymentSub}>{method.sub}</Text>
                </View>
                <View style={[S.radioOuter, selected && S.radioOuterActive]}>
                  {selected && <View style={S.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Banking Info */}
        {payment === "banking" && (
          <View style={[S.section, { backgroundColor: "#FEF9E7" }]}>
            <Text style={S.sectionTitle}>🏦 Thông tin chuyển khoản</Text>
            <Text style={S.bankInfo}>Ngân hàng: <Text style={S.bankValue}>Vietcombank</Text></Text>
            <Text style={S.bankInfo}>Số TK: <Text style={S.bankValue}>1234 5678 9012</Text></Text>
            <Text style={S.bankInfo}>Chủ TK: <Text style={S.bankValue}>LUXE FASHION</Text></Text>
            <Text style={S.bankNote}>Nội dung: Mã đơn hàng sẽ được gửi qua email sau khi đặt hàng</Text>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Footer CTA */}
      <View style={S.footer}>
        <View style={S.footerInfo}>
          <Text style={S.footerLabel}>TỔNG THANH TOÁN</Text>
          <Text style={S.footerPrice}>{formatPrice(totalPrice)}</Text>
        </View>
        <TouchableOpacity
          style={[S.orderBtn, loading && { opacity: 0.6 }]}
          onPress={handlePlaceOrder}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.dark} />
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="bag-check-outline" size={20} color={COLORS.dark} />
              <Text style={S.orderBtnText}>ĐẶT HÀNG</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.cream },

  header: {
    backgroundColor: COLORS.dark,
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backBtn:     { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, textAlign: "center", fontSize: SIZES.lg, fontWeight: "600", color: COLORS.gold, letterSpacing: 1 },

  section: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    margin: 16,
    marginBottom: 0,
    padding: 16,
    ...SHADOW.sm,
  },
  sectionTitle: { fontSize: SIZES.base, fontWeight: "700", color: COLORS.dark, marginBottom: 14, letterSpacing: 0.3 },

  orderItem:      { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  orderItemName:  { flex: 1, fontSize: SIZES.sm, color: COLORS.dark, fontWeight: "500" },
  orderItemMeta:  { fontSize: SIZES.xs, color: COLORS.textMuted },
  orderItemPrice: { fontSize: SIZES.sm, fontWeight: "700", color: COLORS.gold },
  divider:        { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  totalRow:       { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalLabel:     { fontSize: SIZES.sm, fontWeight: "700", color: COLORS.dark, letterSpacing: 1 },
  totalValue:     { fontSize: SIZES.xl, fontWeight: "700", color: COLORS.gold },

  inputLabel: { fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 6, marginTop: 10, fontWeight: "500" },
  input: {
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: SIZES.md,
    color: COLORS.dark,
  },
  inputMulti: { height: 80, textAlignVertical: "top", paddingTop: 12 },

  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 10,
    gap: 12,
    backgroundColor: COLORS.cream,
  },
  paymentCardActive: {
    borderColor: COLORS.gold,
    backgroundColor: "rgba(201,169,110,0.06)",
  },
  paymentIconBox: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.border,
    alignItems: "center", justifyContent: "center",
  },
  paymentIconBoxActive: { backgroundColor: COLORS.gold },
  paymentLabel:       { fontSize: SIZES.md, color: COLORS.dark, fontWeight: "600" },
  paymentLabelActive: { color: COLORS.dark },
  paymentSub:         { fontSize: SIZES.xs, color: COLORS.textMuted, marginTop: 2 },
  radioOuter: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: COLORS.border,
    alignItems: "center", justifyContent: "center",
  },
  radioOuterActive: { borderColor: COLORS.gold },
  radioInner: { width: 11, height: 11, borderRadius: 6, backgroundColor: COLORS.gold },

  bankInfo:  { fontSize: SIZES.sm, color: COLORS.dark, marginBottom: 6 },
  bankValue: { fontWeight: "700" },
  bankNote:  { fontSize: SIZES.xs, color: COLORS.textMuted, marginTop: 8, fontStyle: "italic" },

  footer: {
    position: "absolute", bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.dark,
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    paddingBottom: 32,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    gap: 16,
  },
  footerInfo:  { flex: 1 },
  footerLabel: { fontSize: 10, letterSpacing: 2, color: COLORS.textMuted },
  footerPrice: { fontSize: SIZES.xl, fontWeight: "700", color: COLORS.gold, marginTop: 2 },
  orderBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  orderBtnText: { fontSize: SIZES.md, fontWeight: "700", color: COLORS.dark, letterSpacing: 1.5 },
});
