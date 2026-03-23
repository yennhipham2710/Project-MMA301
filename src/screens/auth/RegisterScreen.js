import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { COLORS, SIZES, RADIUS } from "../../constants/theme";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", role: "customer" });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    const { name, email, password, confirm, role } = form;
    if (!name.trim() || !email.trim() || !password || !confirm) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin"); return;
    }
    if (password !== confirm) { Alert.alert("Lỗi", "Mật khẩu xác nhận không khớp"); return; }
    if (password.length < 6)  { Alert.alert("Lỗi", "Mật khẩu tối thiểu 6 ký tự"); return; }

    setLoading(true);
    const result = await register(email.trim(), password, name.trim(), role);
    setLoading(false);

    if (result.success) {
      Alert.alert("Thành công 🎉", "Tài khoản đã tạo. Hãy đăng nhập!", [
        { text: "Đăng nhập ngay", onPress: () => navigation.navigate("Login") },
      ]);
    } else {
      Alert.alert("Đăng ký thất bại", result.error);
    }
  };

  const FIELDS = [
    { label: "HỌ & TÊN",              key: "name",     placeholder: "Nguyễn Văn A" },
    { label: "EMAIL",                  key: "email",    placeholder: "your@email.com", keyboard: "email-address", autoCapitalize: "none" },
    { label: "MẬT KHẨU",              key: "password", placeholder: "Tối thiểu 6 ký tự", secure: true },
    { label: "XÁC NHẬN MẬT KHẨU",    key: "confirm",  placeholder: "Nhập lại mật khẩu", secure: true },
  ];

  return (
    <KeyboardAvoidingView style={S.root} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={S.scroll} showsVerticalScrollIndicator={false}>

        <View style={S.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={S.backBtn}>
            <Text style={S.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={S.brand}>Fashion Luxury</Text>
          <Text style={S.tagline}>Tạo tài khoản mới</Text>
        </View>

        <View style={S.card}>
          <Text style={S.title}>Đăng ký</Text>

          {FIELDS.map(({ label, key, placeholder, keyboard, autoCapitalize, secure }) => (
            <View key={key} style={S.fieldWrap}>
              <Text style={S.label}>{label}</Text>
              <TextInput
                style={S.input}
                value={form[key]}
                onChangeText={set(key)}
                placeholder={placeholder}
                placeholderTextColor={COLORS.textMuted}
                keyboardType={keyboard}
                autoCapitalize={autoCapitalize || "sentences"}
                secureTextEntry={secure}
              />
            </View>
          ))}

          {/* Role Selector */}
          <View style={S.fieldWrap}>
            <Text style={S.label}>VAI TRÒ</Text>
            <View style={S.roleRow}>
              {[
                { value: "customer", label: "👤 Khách hàng" },
                { value: "admin",    label: "🔑 Quản trị viên" },
              ].map((r) => (
                <TouchableOpacity
                  key={r.value}
                  style={[S.roleBtn, form.role === r.value && S.roleBtnActive]}
                  onPress={() => set("role")(r.value)}
                >
                  <Text style={[S.roleBtnText, form.role === r.value && S.roleBtnTextActive]}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={[S.btnPrimary, loading && S.btnDisabled]} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.gold} /> : <Text style={S.btnText}>TẠO TÀI KHOẢN</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={S.loginLink} onPress={() => navigation.navigate("Login")}>
            <Text style={S.loginLinkText}>Đã có tài khoản? <Text style={{ color: COLORS.gold }}>Đăng nhập</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const S = StyleSheet.create({
  root:    { flex: 1, backgroundColor: COLORS.dark },
  scroll:  { flexGrow: 1 },
  header:  { paddingTop: 60, paddingHorizontal: 28, paddingBottom: 36 },
  backBtn: { marginBottom: 16 },
  backIcon:{ fontSize: 24, color: COLORS.gold },
  brand:   { fontSize: 40, fontWeight: "300", color: COLORS.gold, letterSpacing: 12 },
  tagline: { fontSize: 12, color: COLORS.textMuted, letterSpacing: 2, marginTop: 4 },
  card:    { flex: 1, backgroundColor: COLORS.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 28 },
  title:   { fontSize: 28, fontWeight: "300", color: COLORS.dark, marginBottom: 24 },
  fieldWrap:   { marginBottom: 16 },
  label:   { fontSize: 10, fontWeight: "600", letterSpacing: 2.5, color: COLORS.textMuted, marginBottom: 8 },
  input:   { backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.sm, paddingHorizontal: 16, paddingVertical: 13, fontSize: SIZES.base, color: COLORS.dark },
  roleRow: { flexDirection: "row", gap: 12 },
  roleBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.sm, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white, alignItems: "center" },
  roleBtnActive: { borderColor: COLORS.dark, backgroundColor: COLORS.dark },
  roleBtnText:   { fontSize: SIZES.sm, color: COLORS.textMuted, fontWeight: "500" },
  roleBtnTextActive: { color: COLORS.gold },
  btnPrimary: { backgroundColor: COLORS.dark, borderRadius: RADIUS.sm, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: COLORS.gold, fontSize: SIZES.sm, fontWeight: "600", letterSpacing: 3 },
  loginLink: { alignItems: "center", marginTop: 20, paddingBottom: 20 },
  loginLinkText: { fontSize: SIZES.md, color: COLORS.textMuted },
});
