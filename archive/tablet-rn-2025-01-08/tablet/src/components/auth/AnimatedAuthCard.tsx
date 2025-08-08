/**
 * Animated Auth Card Component for SalonX Tablet
 * Optimized animations for 60fps performance on iPad
 */

import React, { useEffect, useRef } from 'react'
import { Animated } from 'react-native'
import { Card } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'

interface AnimatedAuthCardProps {
  children: React.ReactNode
  visible: boolean
  delay?: number
  style?: any
  elevation?: number
}

const AnimatedAuthCard: React.FC<AnimatedAuthCardProps> = ({
  children,
  visible,
  delay = 0,
  style,
  elevation = 4
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current
  const slideAnim = useRef(new Animated.Value(30)).current

  useEffect(() => {
    if (visible) {
      // Entrance animation with stagger
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true
          })
        ])
      ]).start()
    } else {
      // Exit animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 200,
          useNativeDriver: true
        }),
        Animated.timing(slideAnim, {
          toValue: -20,
          duration: 200,
          useNativeDriver: true
        })
      ]).start()
    }
  }, [visible, delay, fadeAnim, scaleAnim, slideAnim])

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            { translateY: slideAnim }
          ]
        },
        style
      ]}
    >
      <Card elevation={elevation} style={{ borderRadius: moderateScale(16) }}>
        {children}
      </Card>
    </Animated.View>
  )
}

export default AnimatedAuthCard