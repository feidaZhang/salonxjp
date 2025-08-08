/**
 * Welcome Screen for SalonX Tablet
 * Post-login welcome with staff greeting and salon context
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import { Text, Card, Avatar, Divider } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JapaneseText } from '../theme/japaneseFonts'
import { TabletButton } from '../components/ui/TabletButton'
import { useAuth } from '../contexts/AuthContext'
import { AUTH_JAPANESE_TERMS } from '../types/auth'
import { SessionStatusIndicator } from '../components/auth/SessionManager'

interface WelcomeScreenProps {
  onContinue: () => void
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onContinue }) => {
  const { profile, currentStaff, deviceSession, availableStaff } = useAuth()
  
  // Animation values
  const [fadeAnim] = useState(new Animated.Value(0))
  const [slideAnim] = useState(new Animated.Value(50))
  
  // Get current time for appropriate greeting
  const getCurrentGreeting = (): string => {
    const hour = new Date().getHours()
    if (hour < 10) return 'おはようございます'
    if (hour < 18) return 'こんにちは'
    return 'お疲れさまです'
  }

  // Get salon activity summary
  const getSalonStatus = () => {
    const onlineStaff = availableStaff.filter(staff => staff.is_online).length
    const totalStaff = availableStaff.length
    
    return {
      onlineStaff,
      totalStaff,
      greeting: getCurrentGreeting()
    }
  }

  const { onlineStaff, totalStaff, greeting } = getSalonStatus()

  useEffect(() => {
    // Staggered entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true
      })
    ]).start()
  }, [fadeAnim, slideAnim])

  const handleContinue = () => {
    // Exit animation before continuing
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.timing(slideAnim, {
        toValue: -30,
        duration: 300,
        useNativeDriver: true
      })
    ]).start(() => {
      onContinue()
    })
  }

  const staffToDisplay = currentStaff || {
    name: profile?.name || '',
    role: profile?.role || 'assistant' as const,
    avatar_url: profile?.avatar_url
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.content}>
        {/* Header with Greeting */}
        <View style={styles.header}>
          <JapaneseText style={styles.greeting}>
            {greeting}
          </JapaneseText>
          <Text style={styles.appTitle}>SalonX</Text>
        </View>

        {/* Staff Welcome Card */}
        <Card style={styles.welcomeCard} elevation={4}>
          <Card.Content style={styles.cardContent}>
            {/* Staff Info */}
            <View style={styles.staffSection}>
              <Avatar.Text 
                size={moderateScale(80)} 
                label={staffToDisplay.name.charAt(0)} 
                style={styles.staffAvatar}
              />
              
              <View style={styles.staffInfo}>
                <Text style={styles.staffName}>
                  {staffToDisplay.name} 様
                </Text>
                <JapaneseText style={styles.staffRole}>
                  {AUTH_JAPANESE_TERMS.roles[staffToDisplay.role]}
                </JapaneseText>
                
                {/* Session Status */}
                <View style={styles.sessionStatus}>
                  <SessionStatusIndicator />
                </View>
              </View>
            </View>

            <Divider style={styles.divider} />

            {/* Salon Status */}
            <View style={styles.salonStatus}>
              <JapaneseText style={styles.statusTitle}>
                サロン状況
              </JapaneseText>
              
              <View style={styles.statusGrid}>
                <View style={styles.statusItem}>
                  <Text style={styles.statusNumber}>{onlineStaff}</Text>
                  <JapaneseText style={styles.statusLabel}>
                    オンラインスタッフ
                  </JapaneseText>
                </View>
                
                <View style={styles.statusDivider} />
                
                <View style={styles.statusItem}>
                  <Text style={styles.statusNumber}>{totalStaff}</Text>
                  <JapaneseText style={styles.statusLabel}>
                    登録スタッフ
                  </JapaneseText>
                </View>
                
                <View style={styles.statusDivider} />
                
                <View style={styles.statusItem}>
                  <Text style={styles.statusNumber}>
                    {deviceSession?.salon_id ? '接続済み' : '未接続'}
                  </Text>
                  <JapaneseText style={styles.statusLabel}>
                    デバイス状態
                  </JapaneseText>
                </View>
              </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
              <JapaneseText style={styles.actionsTitle}>
                今日も一日、よろしくお願いいたします
              </JapaneseText>
              
              <TabletButton
                size="large"
                variant="primary"
                onPress={handleContinue}
                style={styles.continueButton}
                icon="arrow-right"
              >
                POSシステムを開始
              </TabletButton>
            </View>
          </Card.Content>
        </Card>

        {/* Footer */}
        <View style={styles.footer}>
          <JapaneseText style={styles.footerText}>
            • デバイスは自動的にロックされます（15分間操作なし）{'\n'}
            • セッションは8時間有効です{'\n'}
            • 問題がございましたらオーナーまでお声がけください
          </JapaneseText>
        </View>
      </View>
    </Animated.View>
  )
}

// Screen dimensions removed - unused

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
    maxWidth: moderateScale(600),
    alignSelf: 'center',
    width: '100%'
  },
  header: {
    alignItems: 'center',
    marginBottom: moderateScale(48)
  },
  greeting: {
    fontSize: moderateScale(20),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(12)
  },
  appTitle: {
    fontSize: moderateScale(42),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary
  },
  welcomeCard: {
    width: '100%',
    borderRadius: moderateScale(20),
    marginBottom: moderateScale(32)
  },
  cardContent: {
    padding: moderateScale(32)
  },
  staffSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  staffAvatar: {
    backgroundColor: SalonXTabletTheme.colors.primary,
    marginRight: moderateScale(24)
  },
  staffInfo: {
    flex: 1
  },
  staffName: {
    fontSize: moderateScale(28),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  staffRole: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(12)
  },
  sessionStatus: {
    alignSelf: 'flex-start'
  },
  divider: {
    marginBottom: moderateScale(24)
  },
  salonStatus: {
    marginBottom: moderateScale(32)
  },
  statusTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(16),
    textAlign: 'center'
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  statusItem: {
    alignItems: 'center',
    flex: 1
  },
  statusNumber: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(4)
  },
  statusLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  statusDivider: {
    width: 1,
    height: moderateScale(40),
    backgroundColor: SalonXTabletTheme.colors.outline,
    marginHorizontal: moderateScale(16)
  },
  quickActions: {
    alignItems: 'center'
  },
  actionsTitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center',
    marginBottom: moderateScale(24),
    lineHeight: moderateScale(24)
  },
  continueButton: {
    width: '100%',
    maxWidth: moderateScale(300)
  },
  footer: {
    alignItems: 'center'
  },
  footerText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(18)
  }
})

export default WelcomeScreen