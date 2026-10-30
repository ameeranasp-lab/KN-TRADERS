import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

interface TermsAcceptanceProps {
  accepted: boolean;
  onAcceptChange: (accepted: boolean) => void;
  error?: string;
}

export default function TermsAcceptance({ accepted, onAcceptChange, error }: TermsAcceptanceProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-start space-x-3 p-4 border rounded-lg bg-muted/30">
        <Checkbox
          id="terms"
          checked={accepted}
          onCheckedChange={(checked) => onAcceptChange(checked === true)}
          className="mt-1"
        />
        <div className="space-y-1">
          <Label
            htmlFor="terms"
            className="text-sm font-medium leading-relaxed cursor-pointer"
          >
            I agree to the{" "}
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="text-primary underline hover:text-primary/80 font-semibold"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms and Conditions
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Terms and Conditions
                  </DialogTitle>
                  <DialogDescription>
                    Please read our terms carefully before using our services
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[50vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section>
                      <h3 className="font-semibold text-base mb-2">1. Acceptance of Terms</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        By using KN Traders' scrap pickup service, you agree to these terms and conditions. 
                        If you do not agree, please do not use our services.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">2. Service Description</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        KN Traders accepts scrap enquiries across India. Pickup availability, transport charges and scheduling require confirmation by our team. We buy various types of scrap materials including
                        metals, paper, plastic, and electronics.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">3. Pricing and Payment</h3>
                      <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                        <li>Prices shown are estimates and may vary based on actual weight and quality</li>
                        <li>Confirm the payment method, timing and final buying price with our team before proceeding</li>
                        <li>Transport charges depend on the location and collection requirements and must be agreed before pickup</li>
                        <li>We reserve the right to refuse materials that don't meet our quality standards</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">4. Booking and Cancellation</h3>
                      <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                        <li>Bookings are subject to availability and confirmation</li>
                        <li>We may reschedule pickups due to weather or operational constraints</li>
                        <li>Cancellations should be made at least 2 hours before scheduled pickup</li>
                        <li>Repeated no-shows may result in service restrictions</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">5. Privacy and Data Protection</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        We collect and store your personal information (name, phone, email, address) 
                        to assess and respond to your enquiry. Website hosting, private storage, verification and communication providers may process the information needed for that purpose. Optional photo assistance sends the selected image to an AI provider only when you request analysis. Do not include unnecessary identity or bank documents. Contact us about correction or deletion; enquiry history requires verification when online tracking is available.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">6. Liability</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        KN Traders is not responsible for any items accidentally included in scrap 
                        materials. Please ensure all valuables and personal items are removed before 
                        pickup. We are not liable for any consequential damages arising from our services.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">7. Prohibited Materials</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        We do not accept hazardous materials, medical waste, radioactive materials, 
                        or any items prohibited by law. Customers are responsible for ensuring 
                        materials are safe and legal to sell.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">8. Contact Information</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        For questions or concerns, contact us at:<br />
                        Phone: +91 9497871067<br />
                        Location: Pattambi, Palakkad, Kerala
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">9. Changes to Terms</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        We reserve the right to modify these terms at any time. Continued use of 
                        our services constitutes acceptance of updated terms.
                      </p>
                    </section>

                    <p className="text-xs text-muted-foreground pt-4 border-t">
                      Content updated: 30 October 2026. Confirm transaction-specific terms with the team.
                    </p>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
            {" "}and{" "}
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="text-primary underline hover:text-primary/80 font-semibold"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Privacy Policy
                  </DialogTitle>
                  <DialogDescription>
                    How we collect, use, and protect your information
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-[50vh] pr-4">
                  <div className="space-y-4 text-sm">
                    <section>
                      <h3 className="font-semibold text-base mb-2">Information We Collect</h3>
                      <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                        <li>Name, phone number, and email address</li>
                        <li>Pickup address and location details</li>
                        <li>Scrap item details and photos you upload</li>
                        <li>Booking history and transaction records</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">How We Use Your Information</h3>
                      <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                        <li>To schedule and complete scrap pickups</li>
                        <li>To send booking confirmations and updates</li>
                        <li>To verify your identity via OTP for order tracking</li>
                        <li>To improve our services and customer experience</li>
                      </ul>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">Data Protection</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        We implement security measures including encrypted connections, 
                        secure database storage, and OTP verification to protect your 
                        personal information from unauthorized access.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">Data Retention</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        We retain your booking data for our business records. You may 
                        request deletion of your personal data by contacting us directly.
                      </p>
                    </section>

                    <section>
                      <h3 className="font-semibold text-base mb-2">Your Rights</h3>
                      <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                        <li>Access your personal data</li>
                        <li>Request correction of inaccurate data</li>
                        <li>Request deletion of your data</li>
                        <li>Withdraw consent for data processing</li>
                      </ul>
                    </section>

                    <p className="text-xs text-muted-foreground pt-4 border-t">
                      Last updated: January 2026
                    </p>
                  </div>
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </Label>
          <p className="text-xs text-muted-foreground">
            Your data is protected and used only for providing our services
          </p>
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}

