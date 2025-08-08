-- ==============================================================================
-- Atomic Transaction Function for SalonX POS
-- ==============================================================================
--
-- Professional atomic transaction processing with inventory integration
-- Ensures all-or-nothing operations for data consistency
-- Maintains salon_id isolation through RLS
--
-- ==============================================================================

-- Function to process atomic POS transaction
CREATE OR REPLACE FUNCTION process_atomic_transaction(
  p_transaction_id UUID,
  p_salon_id UUID,
  p_client_id UUID DEFAULT NULL,
  p_appointment_id UUID DEFAULT NULL,
  p_subtotal INTEGER,
  p_tax_amount INTEGER,
  p_discount_amount INTEGER DEFAULT 0,
  p_total_amount INTEGER,
  p_payment_method payment_method,
  p_payment_status payment_status DEFAULT 'completed',
  p_amount_received INTEGER DEFAULT NULL,
  p_change_given INTEGER DEFAULT NULL,
  p_staff_id UUID,
  p_processed_by UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_transaction_items JSONB
) RETURNS JSONB AS $$
DECLARE
  v_receipt_number TEXT;
  v_item JSONB;
  v_result JSONB;
  v_inventory_record RECORD;
  v_movement_id UUID;
BEGIN
  -- Start transaction
  BEGIN
    -- Generate receipt number
    SELECT generate_receipt_number(p_salon_id) INTO v_receipt_number;
    
    -- Insert main transaction record
    INSERT INTO transactions (
      id,
      salon_id,
      client_id,
      appointment_id,
      subtotal,
      tax_amount,
      discount_amount,
      total_amount,
      payment_method,
      payment_status,
      amount_received,
      change_given,
      staff_id,
      processed_by,
      receipt_number,
      notes,
      created_by
    ) VALUES (
      p_transaction_id,
      p_salon_id,
      p_client_id,
      p_appointment_id,
      p_subtotal,
      p_tax_amount,
      p_discount_amount,
      p_total_amount,
      p_payment_method,
      p_payment_status,
      p_amount_received,
      p_change_given,
      p_staff_id,
      p_processed_by,
      v_receipt_number,
      p_notes,
      p_staff_id
    );

    -- Process transaction items
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_transaction_items)
    LOOP
      -- Insert transaction item
      INSERT INTO transaction_items (
        transaction_id,
        salon_id,
        item_type,
        item_id,
        item_name,
        quantity,
        unit_price,
        discount_amount,
        total_price,
        tax_rate,
        staff_id
      ) VALUES (
        p_transaction_id,
        p_salon_id,
        (v_item->>'type')::TEXT,
        (v_item->>'id')::UUID,
        v_item->>'name',
        (v_item->>'quantity')::INTEGER,
        (v_item->>'unitPrice')::INTEGER,
        COALESCE((v_item->>'discountAmount')::INTEGER, 0),
        (v_item->>'totalPrice')::INTEGER,
        (v_item->>'taxRate')::DECIMAL,
        CASE 
          WHEN v_item->>'staffId' IS NOT NULL THEN (v_item->>'staffId')::UUID
          ELSE NULL
        END
      );

      -- Update inventory for product items (only if payment is completed)
      IF p_payment_status = 'completed' AND (v_item->>'type') = 'product' THEN
        -- Get current inventory
        SELECT * INTO v_inventory_record
        FROM inventory 
        WHERE product_id = (v_item->>'id')::UUID 
        AND salon_id = p_salon_id;

        IF FOUND THEN
          -- Update stock (allow negative stock)
          UPDATE inventory 
          SET current_stock = current_stock - (v_item->>'quantity')::INTEGER,
              updated_at = NOW()
          WHERE product_id = (v_item->>'id')::UUID 
          AND salon_id = p_salon_id;

          -- Create inventory movement record
          v_movement_id := uuid_generate_v4();
          INSERT INTO inventory_movements (
            id,
            salon_id,
            product_id,
            movement_type,
            quantity,
            reference_type,
            reference_id,
            notes,
            created_by
          ) VALUES (
            v_movement_id,
            p_salon_id,
            (v_item->>'id')::UUID,
            'sale'::movement_type,
            -(v_item->>'quantity')::INTEGER, -- Negative for outgoing
            'transaction',
            p_transaction_id,
            'POS transaction: ' || (v_item->>'name'),
            p_staff_id
          );

          -- Create stock alert if inventory goes negative
          IF (v_inventory_record.current_stock - (v_item->>'quantity')::INTEGER) < 0 THEN
            INSERT INTO notifications (
              salon_id,
              type,
              title,
              message,
              data
            ) VALUES (
              p_salon_id,
              'inventory'::notification_type,
              '在庫不足警告',
              (v_item->>'name') || 'の在庫がマイナスになりました。至急補充が必要です。',
              jsonb_build_object(
                'productId', v_item->>'id',
                'productName', v_item->>'name',
                'currentStock', v_inventory_record.current_stock - (v_item->>'quantity')::INTEGER,
                'alertType', 'negative_stock'
              )
            );
          END IF;
        END IF;
      END IF;
    END LOOP;

    -- Create audit log entry
    INSERT INTO audit_logs (
      salon_id,
      user_id,
      action,
      resource,
      resource_id,
      new_data
    ) VALUES (
      p_salon_id,
      p_staff_id,
      'atomic_transaction_created',
      'transaction',
      p_transaction_id,
      jsonb_build_object(
        'receiptNumber', v_receipt_number,
        'totalAmount', p_total_amount,
        'paymentMethod', p_payment_method,
        'itemCount', jsonb_array_length(p_transaction_items)
      )
    );

    -- Build success result
    v_result := jsonb_build_object(
      'success', true,
      'transactionId', p_transaction_id,
      'receiptNumber', v_receipt_number,
      'message', 'Transaction processed successfully'
    );

    RETURN v_result;

  EXCEPTION
    WHEN OTHERS THEN
      -- Rollback and return error
      RAISE;
      RETURN jsonb_build_object(
        'success', false,
        'error', SQLERRM,
        'message', 'Transaction processing failed'
      );
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users  
GRANT EXECUTE ON FUNCTION process_atomic_transaction TO authenticated;

-- Function to void transaction with inventory restoration
CREATE OR REPLACE FUNCTION void_atomic_transaction(
  p_transaction_id UUID,
  p_salon_id UUID,
  p_void_reason TEXT,
  p_voided_by UUID
) RETURNS JSONB AS $$
DECLARE
  v_transaction RECORD;
  v_item RECORD;
  v_result JSONB;
BEGIN
  -- Start transaction
  BEGIN
    -- Get transaction details
    SELECT * INTO v_transaction
    FROM transactions
    WHERE id = p_transaction_id 
    AND salon_id = p_salon_id;

    IF NOT FOUND THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Transaction not found'
      );
    END IF;

    IF v_transaction.payment_status = 'voided' THEN
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Transaction already voided'
      );
    END IF;

    -- Update transaction to voided status
    UPDATE transactions
    SET payment_status = 'voided',
        voided_by = p_voided_by,
        voided_at = NOW(),
        void_reason = p_void_reason,
        updated_at = NOW()
    WHERE id = p_transaction_id;

    -- Restore inventory for product items
    FOR v_item IN 
      SELECT * 
      FROM transaction_items 
      WHERE transaction_id = p_transaction_id 
      AND item_type = 'product'
    LOOP
      -- Restore stock
      UPDATE inventory
      SET current_stock = current_stock + v_item.quantity,
          updated_at = NOW()
      WHERE product_id = v_item.item_id
      AND salon_id = p_salon_id;

      -- Create inventory movement for restoration
      INSERT INTO inventory_movements (
        id,
        salon_id,
        product_id,
        movement_type,
        quantity,
        reference_type,
        reference_id,
        notes,
        created_by
      ) VALUES (
        uuid_generate_v4(),
        p_salon_id,
        v_item.item_id,
        'return'::movement_type,
        v_item.quantity, -- Positive for incoming
        'transaction',
        p_transaction_id,
        'Voided transaction: ' || p_void_reason,
        p_voided_by
      );
    END LOOP;

    -- Create audit log entry
    INSERT INTO audit_logs (
      salon_id,
      user_id,
      action,
      resource,
      resource_id,
      old_data,
      new_data
    ) VALUES (
      p_salon_id,
      p_voided_by,
      'transaction_voided',
      'transaction',
      p_transaction_id,
      jsonb_build_object('originalStatus', v_transaction.payment_status),
      jsonb_build_object(
        'voidReason', p_void_reason,
        'voidedBy', p_voided_by,
        'originalAmount', v_transaction.total_amount
      )
    );

    -- Build success result
    v_result := jsonb_build_object(
      'success', true,
      'transactionId', p_transaction_id,
      'message', 'Transaction voided successfully'
    );

    RETURN v_result;

  EXCEPTION
    WHEN OTHERS THEN
      -- Return error
      RETURN jsonb_build_object(
        'success', false,
        'error', SQLERRM,
        'message', 'Transaction void failed'
      );
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION void_atomic_transaction TO authenticated;

-- Function to get transaction statistics
CREATE OR REPLACE FUNCTION get_transaction_stats(
  p_salon_id UUID,
  p_date DATE DEFAULT CURRENT_DATE
) RETURNS JSONB AS $$
DECLARE
  v_stats JSONB;
  v_cash_count INTEGER;
  v_card_count INTEGER;
  v_total_revenue INTEGER;
  v_transaction_count INTEGER;
  v_service_revenue INTEGER;
  v_product_revenue INTEGER;
  v_peak_hour INTEGER;
BEGIN
  -- Get basic transaction stats
  SELECT 
    COUNT(*) as transaction_count,
    COALESCE(SUM(total_amount), 0) as total_revenue,
    COUNT(*) FILTER (WHERE payment_method = 'cash') as cash_count,
    COUNT(*) FILTER (WHERE payment_method = 'card') as card_count
  INTO v_transaction_count, v_total_revenue, v_cash_count, v_card_count
  FROM transactions
  WHERE salon_id = p_salon_id
  AND DATE(created_at) = p_date
  AND payment_status = 'completed';

  -- Get service vs product revenue
  SELECT 
    COALESCE(SUM(total_price) FILTER (WHERE item_type = 'service'), 0) as service_revenue,
    COALESCE(SUM(total_price) FILTER (WHERE item_type = 'product'), 0) as product_revenue
  INTO v_service_revenue, v_product_revenue
  FROM transaction_items ti
  JOIN transactions t ON t.id = ti.transaction_id
  WHERE t.salon_id = p_salon_id
  AND DATE(t.created_at) = p_date
  AND t.payment_status = 'completed';

  -- Get peak hour (most transactions)
  SELECT EXTRACT(hour FROM created_at)::INTEGER
  INTO v_peak_hour
  FROM transactions  
  WHERE salon_id = p_salon_id
  AND DATE(created_at) = p_date
  AND payment_status = 'completed'
  GROUP BY EXTRACT(hour FROM created_at)
  ORDER BY COUNT(*) DESC
  LIMIT 1;

  -- Build result
  v_stats := jsonb_build_object(
    'date', p_date,
    'totalRevenue', v_total_revenue,
    'transactionCount', v_transaction_count,
    'averageTransaction', CASE 
      WHEN v_transaction_count > 0 THEN v_total_revenue / v_transaction_count 
      ELSE 0 
    END,
    'cashTransactions', v_cash_count,
    'cardTransactions', v_card_count,
    'serviceRevenue', v_service_revenue,
    'productRevenue', v_product_revenue,
    'peakHour', COALESCE(v_peak_hour, 9)
  );

  RETURN v_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_transaction_stats TO authenticated;