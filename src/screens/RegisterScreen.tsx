import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Escribe tu nombre'),
  email: z.string().trim().email('Correo invalido'),
  password: z.string().min(6, 'Minimo 6 caracteres'),
  confirmPassword: z.string().min(6, 'Confirma tu contrasena'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Las contrasenas no coinciden',
  path: ['confirmPassword'],
});

type RegisterFormValues = z.infer<typeof registerSchema>;
type Props = NativeStackScreenProps<{ Login: undefined; Register: undefined }, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
  const submitForm = handleSubmit(() => {
    setMsg('Cuenta creada. Ya puedes iniciar sesion.');
    setTimeout(() => navigation.navigate('Login'), 900);
  });
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.title}>Crear cuenta</Text>
        <Controller control={control} name="name" render={({ field }) => (
          <TextInput style={styles.input} placeholder="Nombre" value={field.value} onChangeText={field.onChange} />
        )} />
        {errors.name && <Text style={styles.err}>{errors.name.message}</Text>}
        <Controller control={control} name="email" render={({ field }) => (
          <TextInput style={styles.input} placeholder="Correo" autoCapitalize="none" value={field.value} onChangeText={field.onChange} />
        )} />
        {errors.email && <Text style={styles.err}>{errors.email.message}</Text>}
        <Controller control={control} name="password" render={({ field }) => (
          <TextInput style={styles.input} placeholder="Contrasena" secureTextEntry value={field.value} onChangeText={field.onChange} />
        )} />
        {errors.password && <Text style={styles.err}>{errors.password.message}</Text>}
        <Controller control={control} name="confirmPassword" render={({ field }) => (
          <TextInput style={styles.input} placeholder="Confirmar contrasena" secureTextEntry value={field.value} onChangeText={field.onChange} />
        )} />
        {errors.confirmPassword && <Text style={styles.err}>{errors.confirmPassword.message}</Text>}
        {msg && <Text style={styles.ok}>{msg}</Text>}
        <Pressable style={styles.btn} onPress={() => { void submitForm(); }}>
          <Text style={styles.btnText}>Registrarme</Text>
        </Pressable>
        <Pressable style={styles.link} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Volver a iniciar sesion</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, padding: 10, fontSize: 15 },
  err: { fontSize: 12, color: '#dc2626' },
  ok: { fontSize: 13, color: '#15803d', fontWeight: '500' },
  btn: { marginTop: 8, backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link: { marginTop: 8, alignItems: 'center', paddingVertical: 6 },
  linkText: { color: '#2563eb', fontSize: 14, fontWeight: '500' },
});
