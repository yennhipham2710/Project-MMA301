import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp } from "firebase/firestore";
import { db } from "../../config/firebase";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS, SHADOW } from "../../constants/theme";

const SIZE_LIST = ["XS", "S", "M", "L", "XL", "XXL"];

const PAYMENT_METHODS = [
  { id: "cod",  label: "Tiền mặt (COD)",  icon: "cash-outline" },
  { id: "bank", label: "Chuyển khoản",     icon: "card-outline" },
  { id: "momo", label: "Ví MoMo",          icon: "wallet-outline" },
];

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { addToCart } = useCart();
  const { userProfile } = useAuth();

  const [selectedSize, setSelectedSize]   = useState("M");
  const [qty, setQty]                     = useState(1);
  const [showCheckout, setShowCheckout]   = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading]             = useState(false);

  const [fullName, setFullName] = useState(userProfile?.name || "");
  const [phone, setPhone]       = useState(userProfile?.phone || "");
  const [address, setAddress]   = useState(userProfile?.address || "");
  const [note, setNote]         = useState("");

  const formatPrice = (n) => n?.toLocaleString("vi-VN") + "đ";
  const totalPrice  = product.price * qty;

  const handleAddToCart = () => {
    addToCart({ ...product, selectedSize, qty });
    Alert.alert(
      "Đã thêm vào giỏ",
      `${product.name} (${selectedSize})`,
      [
        { text: "Tiếp tục mua", style: "cancel" },
        { text: "Xem giỏ hàng", onPress: () => navigation.navigate("Cart") },
      ]
    );
  };

  const handleBuyNow = () => {
    if (product.stock === 0) return;
    setShowCheckout(true);
  };

  const handlePlaceOrder = async () => {
    if (!fullName.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập họ tên người nhận.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 9) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập số điện thoại hợp lệ.");
      return;
    }
    if (!address.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập địa chỉ giao hàng.");
      return;
    }

    Alert.alert(
      "Xác nhận đặt hàng",
      `Sản phẩm: ${product.name} (${selectedSize})\nSố lượng: ${qty}\nTổng: ${formatPrice(totalPrice)}\nGiao đến: ${address}`,
      [
        { text: "Hủy", style: "cancel" },
        { text: "Đặt hàng", onPress: submitOrder },
      ]
    );
  };

  const submitOrder = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "orders"), {
        userId:        userProfile?.uid || "guest",
        userName:      fullName,
        userEmail:     userProfile?.email || "",
        phone,
        address,
        note,
        paymentMethod,
        items: [
          {
            productId: product.id,
            name:      product.name,
            price:     product.price,
            qty,
            image:     product.image,
            size:      selectedSize,
          },
        ],
        total:     totalPrice,
        status:    "pending",
        createdAt: serverTimestamp(),
      });

      // Trừ số lượng tồn kho
      await updateDoc(doc(db, "products", product.id), {
        stock: increment(-qty),
      });

      setShowCheckout(false);
      Alert.alert(
        "Đặt hàng thành công!",
        "Đơn hàng đang được xử lý. Cảm ơn bạn đã mua hàng!",
        [
          { text: "Xem đơn hàng", onPress: () => navigation.navigate("Orders") },
          { text: "Tiếp tục mua", style: "cancel" },
        ]
      );
    } catch (err) {
      Alert.alert("Lỗi", "Không thể đặt hàng. Thử lại sau.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ─── CHECKOUT PANEL ─────────────────────────────────────── */
  if (showCheckout) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: COLORS.cream }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* HEADER */}
          <View style={S.coHeader}>
            <TouchableOpacity style={S.backBtn} onPress={() => setShowCheckout(false)}>
              <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
            </TouchableOpacity>
            <Text style={S.coTitle}>Thanh toán</Text>
          </View>

          {/* TÓM TẮT ĐƠN HÀNG */}
          <View style={S.orderSummary}>
            <Text style={S.sectionLabel}>ĐƠN HÀNG</Text>
            <View style={S.summaryRow}>
              <Image
                source={{ uri: product.image || "https://cdn-icons-png.flaticon.com/512/3081/3081559.png" }}
                style={S.summaryImg}
              />
              <View style={{ flex: 1 }}>
                <Text style={S.summaryName} numberOfLines={2}>{product.name}</Text>
                <Text style={S.summaryMeta}>Size: {selectedSize} · Số lượng: {qty}</Text>
                <Text style={S.summaryPrice}>{formatPrice(totalPrice)}</Text>
              </View>
            </View>
          </View>

          {/* THÔNG TIN GIAO HÀNG */}
          <View style={S.formSection}>
            <Text style={S.sectionLabel}>THÔNG TIN GIAO HÀNG</Text>

            <View style={S.inputWrap}>
              <Ionicons name="person-outline" size={16} color={COLORS.textMuted} style={S.inputIcon} />
              <TextInput
                style={S.input}
                placeholder="Họ và tên người nhận *"
                placeholderTextColor={COLORS.textMuted}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={S.inputWrap}>
              <Ionicons name="call-outline" size={16} color={COLORS.textMuted} style={S.inputIcon} />
              <TextInput
                style={S.input}
                placeholder="Số điện thoại *"
                placeholderTextColor={COLORS.textMuted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={S.inputWrap}>
              <Ionicons name="location-outline" size={16} color={COLORS.textMuted} style={S.inputIcon} />
              <TextInput
                style={S.input}
                placeholder="Địa chỉ giao hàng *"
                placeholderTextColor={COLORS.textMuted}
                value={address}
                onChangeText={setAddress}
                multiline
              />
            </View>

            <View style={S.inputWrap}>
              <Ionicons name="chatbubble-outline" size={16} color={COLORS.textMuted} style={S.inputIcon} />
              <TextInput
                style={S.input}
                placeholder="Ghi chú đơn hàng (tuỳ chọn)"
                placeholderTextColor={COLORS.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
              />
            </View>
          </View>

          {/* PHƯƠNG THỨC THANH TOÁN */}
          <View style={S.formSection}>
            <Text style={S.sectionLabel}>PHƯƠNG THỨC THANH TOÁN</Text>

            {PAYMENT_METHODS.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[S.paymentOption, paymentMethod === m.id && S.paymentOptionActive]}
                onPress={() => setPaymentMethod(m.id)}
              >
                <View style={[S.paymentIconBox, paymentMethod === m.id && S.paymentIconBoxActive]}>
                  <Ionicons
                    name={m.icon}
                    size={18}
                    color={paymentMethod === m.id ? COLORS.gold : COLORS.textMuted}
                  />
                </View>
                <Text style={[S.paymentLabel, paymentMethod === m.id && S.paymentLabelActive]}>
                  {m.label}
                </Text>
                <View style={[S.radio, paymentMethod === m.id && S.radioActive]}>
                  {paymentMethod === m.id && <View style={S.radioDot} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* CHI TIẾT GIÁ */}
          <View style={S.formSection}>
            <Text style={S.sectionLabel}>CHI TIẾT THANH TOÁN</Text>

            <View style={S.priceRow}>
              <Text style={S.priceLabel}>Tạm tính</Text>
              <Text style={S.priceVal}>{formatPrice(totalPrice)}</Text>
            </View>

            <View style={S.priceRow}>
              <Text style={S.priceLabel}>Phí vận chuyển</Text>
              <Text style={[S.priceVal, { color: COLORS.success }]}>Miễn phí</Text>
            </View>

            <View style={[S.priceRow, S.priceTotal]}>
              <Text style={S.priceTotalLabel}>TỔNG CỘNG</Text>
              <Text style={S.priceTotalVal}>{formatPrice(totalPrice)}</Text>
            </View>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* FOOTER ĐẶT HÀNG */}
        <View style={S.coFooter}>
          <View>
            <Text style={S.coFooterLabel}>Tổng thanh toán</Text>
            <Text style={S.coFooterPrice}>{formatPrice(totalPrice)}</Text>
          </View>

          <TouchableOpacity
            style={[S.orderBtn, loading && { opacity: 0.6 }]}
            onPress={handlePlaceOrder}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.dark} />
            ) : (
              <>
                <Ionicons name="bag-check-outline" size={18} color={COLORS.dark} />
                <Text style={S.orderBtnText}>ĐẶT HÀNG NGAY</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  /*PRODUCT DETAIL*/
  return (
    <View style={S.root}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* IMAGE */}
        <View style={S.hero}>
          <TouchableOpacity style={S.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
          </TouchableOpacity>

          <Image
            source={{ uri: product.image || "https://cdn-icons-png.flaticon.com/512/3081/3081559.png" }}
            style={S.productImg}
          />

          {product.stock === 0 && (
            <View style={S.outBadge}>
              <Text style={S.outText}>Hết hàng</Text>
            </View>
          )}
        </View>

        <View style={S.content}>

          <View style={S.topRow}>
            <Text style={S.cat}>{product.category}</Text>
            <Text style={S.stock}>Kho: {product.stock}</Text>
          </View>

          <Text style={S.name}>{product.name}</Text>
          <Text style={S.price}>{formatPrice(product.price)}</Text>

          {product.desc && (
            <View style={S.descBox}>
              <Text style={S.sectionLabel}>MÔ TẢ SẢN PHẨM</Text>
              <Text style={S.desc}>{product.desc}</Text>
            </View>
          )}

          {/* SIZE */}
          <View style={S.section}>
            <Text style={S.sectionLabel}>CHỌN SIZE</Text>
            <View style={S.sizeRow}>
              {SIZE_LIST.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[S.sizeBtn, selectedSize === s && S.sizeBtnActive]}
                  onPress={() => setSelectedSize(s)}
                >
                  <Text style={[S.sizeBtnText, selectedSize === s && S.sizeBtnTextActive]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* QTY */}
          <View style={S.section}>
            <Text style={S.sectionLabel}>SỐ LƯỢNG</Text>
            <View style={S.qtyRow}>
              <TouchableOpacity style={S.qtyBtn} onPress={() => setQty(Math.max(1, qty - 1))}>
                <Ionicons name="remove" size={20} color={COLORS.dark} />
              </TouchableOpacity>
              <Text style={S.qtyVal}>{qty}</Text>
              <TouchableOpacity style={S.qtyBtn} onPress={() => setQty(Math.min(product.stock || 99, qty + 1))}>
                <Ionicons name="add" size={20} color={COLORS.dark} />
              </TouchableOpacity>
              <Text style={S.totalPriceTxt}>= {formatPrice(product.price * qty)}</Text>
            </View>
          </View>

        </View>
      </ScrollView>

      {/* FOOTER */}
      <View style={S.footer}>
        <View style={{ flex: 1 }}>
          <Text style={S.footerLabel}>Tổng tiền</Text>
          <Text style={S.footerPrice}>{formatPrice(product.price * qty)}</Text>
        </View>

        <TouchableOpacity
          style={[S.cartBtn, product.stock === 0 && S.ctaBtnOff]}
          onPress={handleAddToCart}
          disabled={product.stock === 0}
        >
          <Ionicons name="cart-outline" size={20} color={COLORS.gold} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[S.ctaBtn, product.stock === 0 && S.ctaBtnOff]}
          onPress={handleBuyNow}
          disabled={product.stock === 0}
        >
          <Ionicons name="flash" size={18} color={COLORS.dark} />
          <Text style={S.ctaBtnText}>
            {product.stock === 0 ? "HẾT HÀNG" : "MUA NGAY"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.cream },

  hero: {
    height: 380,
    backgroundColor: COLORS.goldLight,
    alignItems: "center",
    justifyContent: "center",
  },

  productImg: { width: "100%", height: "100%", resizeMode: "cover" },

  backBtn: {
    position: "absolute",
    top: 52,
    left: 20,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
    ...SHADOW.sm,
  },

  outBadge: {
    position: "absolute",
    bottom: 20,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },

  outText: { color: COLORS.white, fontSize: SIZES.sm, fontWeight: "700" },

  content: { padding: 24 },

  topRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },

  cat: { fontSize: 11, letterSpacing: 2.5, textTransform: "uppercase", color: COLORS.textMuted },

  stock: { fontSize: SIZES.sm, color: COLORS.textMuted },

  name: { fontSize: 26, fontWeight: "300", color: COLORS.dark, marginBottom: 8 },

  price: { fontSize: 28, fontWeight: "700", color: COLORS.gold, marginBottom: 20 },

  descBox: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionLabel: {
    fontSize: 10,
    letterSpacing: 2.5,
    color: COLORS.textMuted,
    fontWeight: "600",
    marginBottom: 10,
  },

  desc: { fontSize: SIZES.md, color: COLORS.dark, lineHeight: 22 },

  section: { marginBottom: 20 },

  sizeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },

  sizeBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  sizeBtnActive: { backgroundColor: COLORS.dark, borderColor: COLORS.dark },

  sizeBtnText: { fontSize: SIZES.sm, fontWeight: "600", color: COLORS.textMuted },

  sizeBtnTextActive: { color: COLORS.gold },

  qtyRow: { flexDirection: "row", alignItems: "center", gap: 16 },

  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  qtyVal: { fontSize: SIZES.xl, fontWeight: "600", color: COLORS.dark, minWidth: 28, textAlign: "center" },

  totalPriceTxt: { fontSize: SIZES.sm, color: COLORS.textMuted, marginLeft: 12 },

  /* FOOTER */
  footer: {
    backgroundColor: COLORS.white,
    padding: 16,
    paddingBottom: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOW.md,
  },

  footerLabel: { fontSize: SIZES.sm, color: COLORS.textMuted },

  footerPrice: { fontSize: SIZES.xl, fontWeight: "700", color: COLORS.dark },

  cartBtn: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.dark,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.dark,
  },

  ctaBtn: {
    flex: 1,
    backgroundColor: COLORS.gold,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },

  ctaBtnOff: { backgroundColor: COLORS.border },

  ctaBtnText: { color: COLORS.dark, fontSize: SIZES.sm, fontWeight: "700", letterSpacing: 1 },

  /* ── CHECKOUT ── */
  coHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },

  coTitle: { fontSize: SIZES.xl, fontWeight: "600", color: COLORS.dark },

  orderSummary: {
    margin: 16,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },

  summaryRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },

  summaryImg: { width: 72, height: 72, borderRadius: RADIUS.md, backgroundColor: COLORS.goldLight },

  summaryName: { fontSize: SIZES.md, fontWeight: "600", color: COLORS.dark, marginBottom: 4, flex: 1 },

  summaryMeta: { fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 6 },

  summaryPrice: { fontSize: SIZES.lg, fontWeight: "700", color: COLORS.gold },

  formSection: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.sm,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 12,
    marginBottom: 10,
    minHeight: 48,
  },

  inputIcon: { marginRight: 8 },

  input: { flex: 1, fontSize: SIZES.md, color: COLORS.dark, paddingVertical: 12 },

  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.cream,
    marginBottom: 8,
  },

  paymentOptionActive: { borderColor: COLORS.dark, backgroundColor: COLORS.white },

  paymentIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  paymentIconBoxActive: { backgroundColor: COLORS.dark },

  paymentLabel: { flex: 1, fontSize: SIZES.md, color: COLORS.textMuted, fontWeight: "500" },

  paymentLabelActive: { color: COLORS.dark, fontWeight: "600" },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  radioActive: { borderColor: COLORS.dark },

  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.dark },

  priceRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },

  priceLabel: { fontSize: SIZES.md, color: COLORS.textMuted },

  priceVal: { fontSize: SIZES.md, color: COLORS.dark, fontWeight: "500" },

  priceTotal: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, marginTop: 4 },

  priceTotalLabel: { fontSize: SIZES.sm, fontWeight: "700", color: COLORS.dark, letterSpacing: 1 },

  priceTotalVal: { fontSize: SIZES.xl, fontWeight: "700", color: COLORS.gold },

  /* CHECKOUT FOOTER */
  coFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.dark,
    padding: 16,
    paddingBottom: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    ...SHADOW.md,
  },

  coFooterLabel: { fontSize: SIZES.sm, color: COLORS.textMuted },

  coFooterPrice: { fontSize: SIZES.xl, fontWeight: "700", color: COLORS.gold },

  orderBtn: {
    flex: 1,
    backgroundColor: COLORS.gold,
    borderRadius: RADIUS.md,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  orderBtnText: { fontSize: SIZES.sm, fontWeight: "700", color: COLORS.dark, letterSpacing: 1 },
});
