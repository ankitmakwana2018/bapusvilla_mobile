import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/contexts/ToastContext';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { loadRazorpay } from '@/lib/razorpayLoader';

interface RazorpayOptions {
  amount: number;
  bookingId: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  propertyName: string;
  onSuccess?: (paymentId: string) => void;
  onFailure?: (error: string) => void;
  onDismiss?: () => void;
}

export function useRazorpay() {
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const initiatePayment = useCallback(
    async (options: RazorpayOptions) => {
      setIsLoading(true);
      try {
        await loadRazorpay();

        const { data: orderData, error: orderError } = await supabase.functions.invoke(
          'create-razorpay-order',
          {
            body: {
              amount: options.amount,
              currency: 'INR',
              receipt: options.bookingId,
              notes: {
                booking_id: options.bookingId,
                guest_name: options.guestName,
                property_name: options.propertyName,
              },
            },
          }
        );

        if (orderError || !orderData) {
          if (orderError instanceof FunctionsHttpError) {
            const details = await orderError.context.json().catch(() => null);
            throw new Error(details?.error || details?.message || orderError.message);
          }
          throw new Error(orderError?.message || 'Failed to create payment order');
        }

        if (!window.Razorpay) {
          throw new Error('Payment checkout could not be initialized.');
        }

        const razorpay = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'BapusVilla',
          description: `Booking for ${options.propertyName}`,
          order_id: orderData.orderId,
          prefill: {
            name: options.guestName,
            email: options.guestEmail,
            contact: options.guestPhone || '',
          },
          theme: {
            color: '#1A3B30',
          },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              const { data: verifyData, error: verifyError } = await supabase.functions.invoke(
                'verify-razorpay-payment',
                {
                  body: {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    booking_id: options.bookingId,
                  },
                }
              );

              if (verifyError || !verifyData?.success) {
                throw new Error(verifyError?.message || 'Payment verification failed');
              }

              showToast({
                title: 'Payment Successful',
                description: 'Your booking has been confirmed!',
                variant: 'success',
              });
              setIsLoading(false);
              options.onSuccess?.(response.razorpay_payment_id);
            } catch (err) {
              const msg = err instanceof Error ? err.message : 'Payment verification failed';
              showToast({
                title: 'Payment Verification Failed',
                description: msg,
                variant: 'error',
              });
              setIsLoading(false);
              options.onFailure?.(msg);
            }
          },
          modal: {
            ondismiss: () => {
              setIsLoading(false);
              options.onDismiss?.();
            },
          },
        });

        razorpay.on('payment.failed', (response) => {
          const msg = response.error?.description || 'Payment could not be processed';
          showToast({ title: 'Payment Failed', description: msg, variant: 'error' });
          setIsLoading(false);
          options.onFailure?.(msg);
        });

        razorpay.open();
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to start payment';
        showToast({ title: 'Payment Error', description: msg, variant: 'error' });
        setIsLoading(false);
        options.onFailure?.(msg);
      }
    },
    [showToast]
  );

  return { initiatePayment, isLoading };
}
