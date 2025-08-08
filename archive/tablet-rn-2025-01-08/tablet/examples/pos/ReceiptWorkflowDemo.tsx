/**
 * Receipt Workflow Demo - POS Core Week 5
 * 
 * Demonstrates professional Japanese receipt system integration
 * Shows complete workflow: transaction → receipt → email/print
 * Cultural compliance: 税込 pricing, お客様 terminology, polite UI
 */

import React, { useState, useCallback } from 'react'
import { View, StyleSheet, Alert, ScrollView } from 'react-native'
import { Card, Button, Text, TextInput, Portal, Modal, ActivityIndicator } from 'react-native-paper'
import { ProfessionalReceiptTemplate, CompactReceiptTemplate } from './ReceiptTemplates'
import { ReceiptService, ReceiptData } from '../../services/ReceiptService'
import { 
  getSuccessMessage,
  JAPANESE_TERMS 
} from '../../utils/culturalCompliance'

/**
 * Props for receipt workflow demo
 */
interface ReceiptWorkflowDemoProps {
  transactionId?: string
  onClose?: () => void
}

/**
 * Receipt workflow states
 */
type WorkflowState = 'idle' | 'generating' | 'display' | 'sending-email' | 'success' | 'error'

/**
 * Complete receipt workflow demonstration
 */
export const ReceiptWorkflowDemo: React.FC<ReceiptWorkflowDemoProps> = ({
  transactionId = 'demo-transaction-123',
  onClose
}) => {
  // State management
  const [workflowState, _setWorkflowState] = useState<WorkflowState>('idle')
  const [receiptData, _setReceiptData] = useState<ReceiptData | null>(null)
  const [emailAddress, _setEmailAddress] = useState('')
  const [customerName, _setCustomerName] = useState('')
  const [statusMessage, _setStatusMessage] = useState('')
  const [showEmailModal, _setShowEmailModal] = useState(false)
  const [performanceMetrics, _setPerformanceMetrics] = useState<{
    generationTime?: number
    emailDeliveryTime?: number
  }>({})

  /**
   * Generate receipt PDF with performance tracking
   */
  const handleGenerateReceipt = useCallback(async () => {
    setWorkflowState('generating')
    setStatusMessage(JAPANESE_TERMS.loading)

    try {
      const startTime = Date.now()
      const result = await ReceiptService.generateReceiptPDF(transactionId)
      const endTime = Date.now()

      if (result.success) {
        // Get receipt data for display
        const displayData = await ReceiptService.getReceiptForDisplay(transactionId)
        
        setReceiptData(displayData)
        setWorkflowState('display')
        setStatusMessage(getSuccessMessage('receipt-generated'))
        setPerformanceMetrics(prev => ({
          ...prev,
          generationTime: endTime - startTime
        }))

        // Show success alert with performance info
        Alert.alert(
          '成功',
          `${getSuccessMessage('receipt-generated')}\n生成時間: ${(endTime - startTime).toFixed(0)}ms`,
          [{ text: 'OK' }]
        )
      } else {
        setWorkflowState('error')
        setStatusMessage(result.error || JAPANESE_TERMS.receiptGenerationError)
        
        Alert.alert(
          'エラー',
          result.error || JAPANESE_TERMS.receiptGenerationError,
          [{ text: 'OK' }]
        )
      }
    } catch (error) {
      setWorkflowState('error')
      const errorMessage = error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      setStatusMessage(errorMessage)
      
      Alert.alert('エラー', errorMessage, [{ text: 'OK' }])
    }
  }, [transactionId])

  /**
   * Handle email sending with validation
   */
  const handleSendEmail = useCallback(async () => {
    if (!emailAddress.trim()) {
      Alert.alert('入力エラー', 'メールアドレスを入力してください', [{ text: 'OK' }])
      return
    }

    setWorkflowState('sending-email')
    setShowEmailModal(false)
    setStatusMessage('メール送信中...')

    try {
      const startTime = Date.now()
      const result = await ReceiptService.sendReceiptEmail(
        transactionId,
        emailAddress.trim(),
        customerName.trim() || undefined
      )
      const endTime = Date.now()

      if (result.success) {
        setWorkflowState('success')
        setStatusMessage(getSuccessMessage('receipt-email-sent'))
        setPerformanceMetrics(prev => ({
          ...prev,
          emailDeliveryTime: endTime - startTime
        }))

        Alert.alert(
          '送信完了',
          `${getSuccessMessage('receipt-email-sent')}\n送信時間: ${(endTime - startTime).toFixed(0)}ms\n宛先: ${emailAddress}`,
          [{ text: 'OK' }]
        )
      } else {
        setWorkflowState('error')
        setStatusMessage(result.error || JAPANESE_TERMS.receiptEmailError)
        
        Alert.alert(
          '送信エラー',
          result.error || JAPANESE_TERMS.receiptEmailError,
          [{ text: 'OK' }]
        )
      }
    } catch (error) {
      setWorkflowState('error')
      const errorMessage = error instanceof Error ? error.message : JAPANESE_TERMS.receiptEmailError
      setStatusMessage(errorMessage)
      
      Alert.alert('送信エラー', errorMessage, [{ text: 'OK' }])
    }
  }, [transactionId, emailAddress, customerName])

  /**
   * Handle print receipt (mock implementation)
   */
  const handlePrintReceipt = useCallback(() => {
    Alert.alert(
      '印刷',
      'レシートプリンターに送信します',
      [
        { text: 'キャンセル', style: 'cancel' },
        { 
          text: '印刷', 
          onPress: () => {
            setStatusMessage('レシートを印刷しました')
            Alert.alert('印刷完了', 'レシートを印刷しました', [{ text: 'OK' }])
          }
        }
      ]
    )
  }, [])

  /**
   * Reset workflow to initial state
   */
  const handleReset = useCallback(() => {
    setWorkflowState('idle')
    setReceiptData(null)
    setEmailAddress('')
    setCustomerName('')
    setStatusMessage('')
    setPerformanceMetrics({})
  }, [])

  /**
   * Render workflow controls
   */
  const renderControls = () => (
    <Card style={styles.controlsCard}>
      <Card.Content>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          領収書発行システム
        </Text>
        
        {/* Status display */}
        {statusMessage && (
          <View style={styles.statusContainer}>
            <Text style={[
              styles.statusText,
              workflowState === 'error' ? styles.errorText : styles.successText
            ]}>
              {statusMessage}
            </Text>
          </View>
        )}

        {/* Performance metrics */}
        {(performanceMetrics.generationTime || performanceMetrics.emailDeliveryTime) && (
          <View style={styles.metricsContainer}>
            <Text style={styles.metricsTitle}>パフォーマンス:</Text>
            {performanceMetrics.generationTime && (
              <Text style={styles.metricsText}>
                PDF生成: {performanceMetrics.generationTime.toFixed(0)}ms
                {performanceMetrics.generationTime > 2000 && (
                  <Text style={styles.warningText}> (目標2秒を超過)</Text>
                )}
              </Text>
            )}
            {performanceMetrics.emailDeliveryTime && (
              <Text style={styles.metricsText}>
                メール送信: {performanceMetrics.emailDeliveryTime.toFixed(0)}ms
                {performanceMetrics.emailDeliveryTime > 3000 && (
                  <Text style={styles.warningText}> (目標3秒を超過)</Text>
                )}
              </Text>
            )}
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.buttonContainer}>
          {workflowState === 'idle' && (
            <Button 
              mode="contained" 
              onPress={handleGenerateReceipt}
              style={styles.primaryButton}
              loading={workflowState === 'generating'}
              disabled={workflowState === 'generating'}
            >
              領収書を作成
            </Button>
          )}

          {workflowState === 'display' && (
            <>
              <Button 
                mode="outlined" 
                onPress={handlePrintReceipt}
                style={styles.actionButton}
              >
                印刷
              </Button>
              <Button 
                mode="outlined" 
                onPress={() => setShowEmailModal(true)}
                style={styles.actionButton}
              >
                メール送信
              </Button>
              <Button 
                mode="contained" 
                onPress={handleReset}
                style={styles.resetButton}
              >
                新規作成
              </Button>
            </>
          )}

          {(workflowState === 'success' || workflowState === 'error') && (
            <Button 
              mode="contained" 
              onPress={handleReset}
              style={styles.resetButton}
            >
              リセット
            </Button>
          )}
        </View>

        {/* Loading indicator */}
        {(workflowState === 'generating' || workflowState === 'sending-email') && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>
              {workflowState === 'generating' ? '領収書作成中...' : 'メール送信中...'}
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  )

  /**
   * Render email input modal
   */
  const renderEmailModal = () => (
    <Portal>
      <Modal
        visible={showEmailModal}
        onDismiss={() => setShowEmailModal(false)}
        contentContainerStyle={styles.modalContainer}
      >
        <Card>
          <Card.Content>
            <Text variant="titleMedium" style={styles.modalTitle}>
              メール送信
            </Text>
            
            <TextInput
              label={`${JAPANESE_TERMS.customer}名 (任意)`}
              value={customerName}
              onChangeText={setCustomerName}
              style={styles.input}
              placeholder="田中 太郎"
            />
            
            <TextInput
              label="メールアドレス *"
              value={emailAddress}
              onChangeText={setEmailAddress}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="example@email.com"
            />
            
            <View style={styles.modalButtons}>
              <Button 
                mode="outlined" 
                onPress={() => setShowEmailModal(false)}
                style={styles.modalButton}
              >
                キャンセル
              </Button>
              <Button 
                mode="contained" 
                onPress={handleSendEmail}
                style={styles.modalButton}
                disabled={!emailAddress.trim()}
              >
                送信
              </Button>
            </View>
          </Card.Content>
        </Card>
      </Modal>
    </Portal>
  )

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        {/* Controls */}
        {renderControls()}

        {/* Receipt Display */}
        {receiptData && workflowState === 'display' && (
          <ProfessionalReceiptTemplate
            receiptData={receiptData}
            onPrint={handlePrintReceipt}
            onEmail={() => setShowEmailModal(true)}
            onClose={onClose}
            showActions={false} // Using custom controls
          />
        )}

        {/* Compact receipt for success state */}
        {receiptData && (workflowState === 'success' || workflowState === 'error') && (
          <CompactReceiptTemplate
            receiptData={receiptData}
            showActions={false}
          />
        )}
      </ScrollView>

      {/* Email Modal */}
      {renderEmailModal()}
    </View>
  )
}

/**
 * Styles for receipt workflow demo
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  controlsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },
  statusContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  successText: {
    color: '#155724',
  },
  errorText: {
    color: '#721c24',
  },
  metricsContainer: {
    backgroundColor: '#e9ecef',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  metricsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  metricsText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  warningText: {
    color: '#dc3545',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  primaryButton: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: '#007bff',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    marginVertical: 4,
    borderColor: '#6c757d',
  },
  resetButton: {
    flex: 1,
    marginHorizontal: 4,
    marginVertical: 4,
    backgroundColor: '#28a745',
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
})

export default ReceiptWorkflowDemo