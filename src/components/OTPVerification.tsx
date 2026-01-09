import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Shield, Loader2, RefreshCw } from "lucide-react";

interface OTPVerificationProps {
  phone: string;
  onVerified: (bookings: any[]) => void;
  onBack: () => void;
  isLoading: boolean;
  onRequestOTP: () => Promise<{ success: boolean; error?: string; otp_for_testing?: string }>;
  onVerifyOTP: (otp: string) => Promise<{ success: boolean; bookings?: any[]; error?: string }>;
}

export default function OTPVerification({
  phone,
  onVerified,
  onBack,
  isLoading,
  onRequestOTP,
  onVerifyOTP,
}: OTPVerificationProps) {
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [testOtp, setTestOtp] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleRequestOTP = async () => {
    setError("");
    const result = await onRequestOTP();
    
    if (result.success) {
      setOtpSent(true);
      if (result.otp_for_testing) {
        setTestOtp(result.otp_for_testing);
      }
      // Start cooldown timer
      setResendCooldown(60);
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setError(result.error || "Failed to send OTP");
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP");
      return;
    }

    setVerifying(true);
    setError("");
    
    const result = await onVerifyOTP(otp);
    
    if (result.success && result.bookings) {
      onVerified(result.bookings);
    } else {
      setError(result.error || "Invalid OTP");
    }
    
    setVerifying(false);
  };

  const maskedPhone = phone.replace(/(\d{2})\d{4}(\d{4})/, "$1****$2");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-lg">
        <Shield className="w-8 h-8 text-primary" />
        <div>
          <h3 className="font-semibold">Secure Verification</h3>
          <p className="text-sm text-muted-foreground">
            For your security, we'll send a one-time password to verify your identity
          </p>
        </div>
      </div>

      {!otpSent ? (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-lg">
              We'll send an OTP to <span className="font-semibold">{maskedPhone}</span>
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              via WhatsApp or SMS
            </p>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg text-center">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={onBack} className="flex-1">
              Back
            </Button>
            <Button 
              onClick={handleRequestOTP} 
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-lg">Enter the 6-digit OTP</p>
            <p className="text-sm text-muted-foreground mt-1">
              Sent to {maskedPhone}
            </p>
          </div>

          {/* Development mode OTP display */}
          {testOtp && (
            <div className="p-3 bg-warning/20 text-warning-foreground text-sm rounded-lg text-center">
              <p className="font-semibold">Test Mode OTP: {testOtp}</p>
              <p className="text-xs mt-1">(This will not appear in production)</p>
            </div>
          )}

          <div className="flex justify-center">
            <InputOTP
              value={otp}
              onChange={(value) => {
                setOtp(value);
                setError("");
              }}
              maxLength={6}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg text-center">
              {error}
            </div>
          )}

          <Button 
            onClick={handleVerifyOTP} 
            disabled={verifying || otp.length !== 6}
            className="w-full"
          >
            {verifying ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify OTP"
            )}
          </Button>

          <div className="flex items-center justify-center gap-2 text-sm">
            <span className="text-muted-foreground">Didn't receive OTP?</span>
            <Button
              variant="link"
              size="sm"
              onClick={handleRequestOTP}
              disabled={isLoading || resendCooldown > 0}
              className="p-0 h-auto"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend"}
            </Button>
          </div>

          <Button variant="ghost" onClick={onBack} className="w-full">
            Use a different number
          </Button>
        </div>
      )}
    </div>
  );
}
