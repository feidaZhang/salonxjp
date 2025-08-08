/**
 * Professional Japanese Receipt Templates - POS Core Week 5
 * 
 * Business-standard receipt layouts with cultural compliance
 * Features: お客様 terminology, 税込 pricing, YYYY年MM月DD日 dates
 * Optimized for tablet display and PDF generation
 */

import React from 'react'
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native'
import { Card, Button, Divider } from 'react-native-paper'
import { ReceiptData, ReceiptLineItem } from '../../services/ReceiptService'
import { formatPrice, JAPANESE_TERMS } from '../../utils/culturalCompliance'

const { width: screenWidth } = Dimensions.get('window')
const RECEIPT_WIDTH = Math.min(screenWidth * 0.9, 400)

/**
 * Props for receipt templates
 */
interface ReceiptTemplateProps {
  receiptData: ReceiptData
  onPrint?: () => void
  onEmail?: () => void
  onClose?: () => void
  showActions?: boolean
}

/**
 * Professional Japanese receipt template for tablet display
 */
export const ProfessionalReceiptTemplate: React.FC<ReceiptTemplateProps> = ({
  receiptData,
  onPrint,
  onEmail,
  onClose,
  showActions = true
}) => {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Card style={styles.receiptCard}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.salonName}>{receiptData.salonInfo.salonName}</Text>
            <Text style={styles.salonAddress}>{receiptData.salonInfo.salonAddress}</Text>
            <Text style={styles.salonContact}>TEL: {receiptData.salonInfo.salonPhone}</Text>
            {receiptData.salonInfo.salonEmail && (
              <Text style={styles.salonContact}>EMAIL: {receiptData.salonInfo.salonEmail}</Text>
            )}
          </View>

          <Divider style={styles.divider} />

          {/* Receipt Title */}
          <View style={styles.titleContainer}>
            <Text style={styles.receiptTitle}>領収書</Text>
          </View>

          {/* Receipt Information */}
          <View style={styles.infoSection}>
            <ReceiptInfoRow label="領収書番号" value={receiptData.receiptNumber} />
            <ReceiptInfoRow label="発行日" value={receiptData.issueDate} />
            <ReceiptInfoRow label="担当スタッフ" value={receiptData.staffName} />
            {receiptData.customerName && (
              <ReceiptInfoRow label={JAPANESE_TERMS.customer} value={receiptData.customerName} />
            )}
          </View>

          <Divider style={styles.divider} />

          {/* Items Table */}
          <View style={styles.itemsSection}>
            <Text style={styles.sectionTitle}>サービス・商品明細</Text>
            
            {/* Table Header */}
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, styles.itemNameColumn]}>項目</Text>
              <Text style={[styles.tableHeaderText, styles.quantityColumn]}>数量</Text>
              <Text style={[styles.tableHeaderText, styles.priceColumn]}>単価</Text>
              <Text style={[styles.tableHeaderText, styles.totalColumn]}>金額</Text>
            </View>

            {/* Table Rows */}
            {receiptData.items.map((item, index) => (
              <ReceiptItemRow key={index} item={item} />
            ))}
          </View>

          <Divider style={styles.divider} />

          {/* Totals Section */}
          <View style={styles.totalsSection}>
            <TotalRow label="小計" amount={receiptData.subtotal} showTaxStatus={false} />
            <TotalRow label="消費税 (10%)" amount={receiptData.taxAmount} showTaxStatus={false} />
            {receiptData.discountAmount > 0 && (
              <TotalRow 
                label="割引" 
                amount={-receiptData.discountAmount} 
                showTaxStatus={false}
                isDiscount={true}
              />
            )}
            <Divider style={styles.totalDivider} />
            <TotalRow 
              label={`${JAPANESE_TERMS.total} (${JAPANESE_TERMS.taxIncluded})`}
              amount={receiptData.totalAmount} 
              isTotal={true} 
            />
          </View>

          {/* Payment Information */}
          <View style={styles.paymentSection}>
            <Text style={styles.sectionTitle}>{JAPANESE_TERMS.payment}方法</Text>
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentMethod}>{receiptData.paymentMethod}</Text>
              {receiptData.amountReceived && (
                <>
                  <ReceiptInfoRow 
                    label="お預り" 
                    value={formatPrice(receiptData.amountReceived)} 
                  />
                  <ReceiptInfoRow 
                    label="お釣り" 
                    value={formatPrice(receiptData.changeGiven || 0)} 
                  />
                </>
              )}
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Footer Messages */}
          <View style={styles.footer}>
            <Text style={styles.businessGreeting}>{receiptData.businessGreeting}</Text>
            <Text style={styles.thankYouMessage}>{receiptData.thankYouMessage}</Text>
            <Text style={styles.footerMessage}>{receiptData.footerMessage}</Text>
            
            <View style={styles.taxNotice}>
              <Text style={styles.taxNoticeText}>
                ※表示価格は全て{JAPANESE_TERMS.taxIncluded}価格です
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      {showActions && (
        <View style={styles.actionButtons}>
          <Button 
            mode="outlined" 
            onPress={onPrint}
            style={[styles.actionButton, styles.printButton]}
            labelStyle={styles.buttonText}
          >
            印刷
          </Button>
          <Button 
            mode="outlined" 
            onPress={onEmail}
            style={[styles.actionButton, styles.emailButton]}
            labelStyle={styles.buttonText}
          >
            メール送信
          </Button>
          <Button 
            mode="contained" 
            onPress={onClose}
            style={[styles.actionButton, styles.closeButton]}
            labelStyle={styles.buttonText}
          >
            閉じる
          </Button>
        </View>
      )}
    </View>
  )
}

/**
 * Compact receipt template for quick display
 */
export const CompactReceiptTemplate: React.FC<ReceiptTemplateProps> = ({
  receiptData,
  showActions: _showActions = false
}) => {
  return (
    <Card style={styles.compactCard}>
      <View style={styles.compactHeader}>
        <Text style={styles.compactSalonName}>{receiptData.salonInfo.salonName}</Text>
        <Text style={styles.compactReceiptNumber}>#{receiptData.receiptNumber}</Text>
      </View>
      
      <View style={styles.compactContent}>
        <Text style={styles.compactDate}>{receiptData.issueDate}</Text>
        <Text style={styles.compactStaff}>担当: {receiptData.staffName}</Text>
        
        <View style={styles.compactTotal}>
          <Text style={styles.compactTotalLabel}>{JAPANESE_TERMS.total}:</Text>
          <Text style={styles.compactTotalAmount}>
            {formatPrice(receiptData.totalAmount)}
          </Text>
        </View>
        
        <Text style={styles.compactPayment}>{receiptData.paymentMethod}</Text>
      </View>
    </Card>
  )
}

/**
 * Receipt information row component
 */
const ReceiptInfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
)

/**
 * Receipt item row component
 */
const ReceiptItemRow: React.FC<{ item: ReceiptLineItem }> = ({ item }) => (
  <View style={styles.tableRow}>
    <View style={styles.itemNameColumn}>
      <Text style={styles.itemName}>{item.name}</Text>
      {item.staffName && (
        <Text style={styles.staffName}>担当: {item.staffName}</Text>
      )}
    </View>
    <Text style={[styles.tableCellText, styles.quantityColumn]}>{item.quantity}</Text>
    <Text style={[styles.tableCellText, styles.priceColumn]}>
      {formatPrice(item.unitPrice)}
    </Text>
    <Text style={[styles.tableCellText, styles.totalColumn]}>
      {formatPrice(item.totalPrice)}
    </Text>
  </View>
)

/**
 * Total row component
 */
const TotalRow: React.FC<{
  label: string
  amount: number
  isTotal?: boolean
  isDiscount?: boolean
  showTaxStatus?: boolean
}> = ({ label, amount, isTotal = false, isDiscount = false, showTaxStatus = true }) => (
  <View style={[styles.totalRow, isTotal && styles.finalTotalRow]}>
    <Text style={[styles.totalLabel, isTotal && styles.finalTotalLabel]}>
      {label}:
    </Text>
    <Text style={[
      styles.totalAmount, 
      isTotal && styles.finalTotalAmount,
      isDiscount && styles.discountAmount
    ]}>
      {isDiscount ? '-' : ''}{formatPrice(Math.abs(amount), showTaxStatus)}
    </Text>
  </View>
)

/**
 * Styles for professional Japanese receipt templates
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  receiptCard: {
    width: RECEIPT_WIDTH,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 100, // Space for action buttons
  },
  
  // Header Styles
  header: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#000',
  },
  salonName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#000',
  },
  salonAddress: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 4,
  },
  salonContact: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 2,
  },
  
  // Title Styles
  titleContainer: {
    padding: 16,
    alignItems: 'center',
  },
  receiptTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#000',
    paddingVertical: 8,
    paddingHorizontal: 24,
    backgroundColor: '#f9f9f9',
  },
  
  // Info Section Styles
  infoSection: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  infoValue: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
  },
  
  // Items Section Styles
  itemsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#000',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    minHeight: 40,
  },
  tableCellText: {
    fontSize: 12,
    color: '#000',
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  
  // Column Widths
  itemNameColumn: {
    flex: 3,
    paddingRight: 8,
  },
  quantityColumn: {
    flex: 1,
  },
  priceColumn: {
    flex: 1.5,
  },
  totalColumn: {
    flex: 1.5,
  },
  
  // Item Styles
  itemName: {
    fontSize: 12,
    color: '#000',
    fontWeight: '500',
  },
  staffName: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  
  // Totals Section Styles
  totalsSection: {
    padding: 16,
    backgroundColor: '#fafafa',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  finalTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#000',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    color: '#333',
  },
  finalTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  totalAmount: {
    fontSize: 14,
    color: '#000',
    textAlign: 'right',
  },
  finalTotalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  discountAmount: {
    color: '#d32f2f',
  },
  
  // Payment Section Styles
  paymentSection: {
    padding: 16,
  },
  paymentInfo: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  paymentMethod: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  
  // Footer Styles
  footer: {
    padding: 16,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  businessGreeting: {
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#000',
  },
  thankYouMessage: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  footerMessage: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 12,
    color: '#666',
    lineHeight: 16,
  },
  taxNotice: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#e8f5e8',
    borderRadius: 4,
  },
  taxNoticeText: {
    fontSize: 10,
    color: '#2e7d32',
    textAlign: 'center',
  },
  
  // Action Buttons Styles
  actionButtons: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  printButton: {
    borderColor: '#2196F3',
  },
  emailButton: {
    borderColor: '#4CAF50',
  },
  closeButton: {
    backgroundColor: '#FF5722',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  
  // Compact Template Styles
  compactCard: {
    margin: 8,
    padding: 12,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactSalonName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
  },
  compactReceiptNumber: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  compactContent: {
    alignItems: 'flex-start',
  },
  compactDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  compactStaff: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  compactTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactTotalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000',
    marginRight: 8,
  },
  compactTotalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  compactPayment: {
    fontSize: 12,
    color: '#666',
  },
  
  // Common Styles
  divider: {
    backgroundColor: '#ddd',
    height: 1,
  },
  totalDivider: {
    backgroundColor: '#000',
    height: 1,
    marginVertical: 8,
  },
})

export default ProfessionalReceiptTemplate