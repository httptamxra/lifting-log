import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
  const { session, signOut } = useAuth();

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(true);
  const [error, setError] = useState('');

  const userId = session?.user.id;
  const email = session?.user.email ?? '';
  const username = email.split('@')[0] || 'Athlete';

  useEffect(() => {
    let active = true;

    async function loadAvatar() {
      if (!userId) {
        setAvatarLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase.storage
          .from('avatars')
          .list(userId);

        if (error) throw error;

        const avatar = data?.find(
          (file) => file.name === 'profile'
        );

        if (avatar) {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from('avatars')
              .createSignedUrl(`${userId}/profile`, 3600);

          if (signedError) throw signedError;

          if (active) {
            setAvatarUrl(signedData.signedUrl);
          }
        } else if (active) {
          setAvatarUrl(null);
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Could not load profile picture.');
        }
      } finally {
        if (active) {
          setAvatarLoading(false);
        }
      }
    }

    setAvatarUrl(null);
    setAvatarLoading(true);
    loadAvatar();

    return () => {
      active = false;
    };
  }, [userId]);

  async function changeProfilePicture() {
    if (!userId || uploading) return;

    setError('');

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (result.canceled) return;

      setUploading(true);

      const image = result.assets[0];

      if (!image.base64) {
        throw new Error('Could not read the selected image.');
      }

      const mimeType = image.mimeType || 'image/jpeg';

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
      ];

      if (!allowedTypes.includes(mimeType)) {
        throw new Error('Please select a JPG, PNG or WebP image.');
      }

      const binary = atob(image.base64);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      if (bytes.byteLength > 5 * 1024 * 1024) {
        throw new Error('Please select an image smaller than 5 MB.');
      }

      const filePath = `${userId}/profile`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, bytes.buffer, {
          contentType: mimeType,
          upsert: true,
          cacheControl: '0',
        });

      if (uploadError) throw uploadError;

      const { data, error: signedError } = await supabase.storage
        .from('avatars')
        .createSignedUrl(filePath, 3600);

      if (signedError) throw signedError;

      setAvatarUrl(
        `${data.signedUrl}&v=${Date.now()}`
      );
    } catch (err: any) {
      setError(err.message || 'Could not upload profile picture.');
    } finally {
      setUploading(false);
    }
  }

  async function removeProfilePicture() {
    if (!userId) return;

    setUploading(true);
    setError('');

    try {
      const { error } = await supabase.storage
        .from('avatars')
        .remove([`${userId}/profile`]);

      if (error) throw error;

      setAvatarUrl(null);
    } catch (err: any) {
      setError(err.message || 'Could not remove profile picture.');
    } finally {
      setUploading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    setError('');

    try {
      await signOut();
    } catch (err: any) {
      setError(err.message || 'Logout failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <Text style={styles.brand}>LIFTING LOG</Text>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.profileCard}>

          <TouchableOpacity
            style={styles.avatarWrapper}
            onPress={changeProfilePicture}
            disabled={uploading || avatarLoading}
            accessibilityLabel="Change profile picture"
          >
            <View style={styles.avatar}>

              {uploading || avatarLoading ? (
                <ActivityIndicator
                  size="large"
                  color="#40362D"
                />
              ) : avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons
                  name="person-outline"
                  size={50}
                  color="#40362D"
                />
              )}

            </View>

            <View style={styles.cameraButton}>
              <Ionicons
                name="camera-outline"
                size={18}
                color="#40362D"
              />
            </View>
          </TouchableOpacity>

          <Text style={styles.username}>{username}</Text>
          <Text style={styles.email}>{email}</Text>

          <TouchableOpacity
            onPress={changeProfilePicture}
            disabled={uploading || avatarLoading}
          >
            <Text style={styles.changePhotoText}>
              {uploading ? 'Uploading...' : 'Change profile picture'}
            </Text>
          </TouchableOpacity>

          {!!avatarUrl && (
            <TouchableOpacity
              onPress={removeProfilePicture}
              disabled={uploading}
            >
              <Text style={styles.removePhotoText}>
                Remove picture
              </Text>
            </TouchableOpacity>
          )}

        </View>

        <Text style={styles.sectionTitle}>
          Account information
        </Text>

        <View style={styles.infoCard}>
          <Ionicons
            name="mail-outline"
            size={24}
            color="#40362D"
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Email address</Text>
            <Text style={styles.value}>{email}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons
            name="shield-checkmark-outline"
            size={24}
            color="#40362D"
          />

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Account status</Text>
            <Text style={styles.value}>Active</Text>
          </View>
        </View>

        {!!error && (
          <Text style={styles.error}>{error}</Text>
        )}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading || uploading}
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.logoutText}>
            {loading ? 'Logging out...' : 'Log Out'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F0E8',
    padding: 22,
  },

  brand: {
    fontSize: 12,
    letterSpacing: 3,
    fontWeight: '700',
    color: '#82776A',
    marginTop: 20,
    marginBottom: 8,
  },

  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 24,
  },

  profileCard: {
    backgroundColor: '#40362D',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    marginBottom: 28,
  },

  avatarWrapper: {
    position: 'relative',
    marginBottom: 18,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#F5F0E8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#DED5C8',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#40362D',
  },

  username: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  email: {
    fontSize: 14,
    color: '#DED5C8',
    marginTop: 6,
  },

  changePhotoText: {
    fontSize: 13,
    color: '#F5F0E8',
    fontWeight: '600',
    marginTop: 18,
    textDecorationLine: 'underline',
  },

  removePhotoText: {
    fontSize: 12,
    color: '#E8B6AA',
    marginTop: 12,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#40362D',
    marginBottom: 16,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DED5C8',
    padding: 18,
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    color: '#82776A',
    marginBottom: 4,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#40362D',
  },

  logoutButton: {
    backgroundColor: '#40362D',
    borderRadius: 14,
    padding: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
    marginBottom: 24,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  error: {
    color: '#A65B50',
    marginTop: 12,
  },
});