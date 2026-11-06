import { z } from 'zod';

export const bookingFormSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long")
    .regex(/^[\p{L}\p{M}\u200c\u200d\s.'’\-]+$/u, "Use letters, spaces, dots, hyphens or apostrophes in your name"),
  
  phone: z.string()
    .trim()
    .transform(val => val.replace(/[\s\-\(\)]/g, '').replace(/^(?:\+91|0091)/, ''))
    .refine(val => /^[6-9]\d{9}$/.test(val), "Enter valid 10-digit Indian mobile number"),
  
  email: z.string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(255, "Email is too long")
    .optional()
    .or(z.literal('')),
  
  address: z.string()
    .trim()
    .min(10, "Address must be at least 10 characters")
    .max(500, "Address is too long"),
  
  pincode: z.string()
    .trim()
    .transform(val => val.replace(/\s/g, ''))
    .refine(val => val === '' || /^[1-9]\d{5}$/.test(val), "Enter valid 6-digit pincode")
    .optional()
    .or(z.literal('')),
  
  city: z.string()
    .trim()
    .max(100, "City name is too long")
    .optional()
    .or(z.literal('')),
  
  state: z.string()
    .trim()
    .max(100, "State name is too long")
    .optional()
    .or(z.literal('')),
  
  notes: z.string()
    .trim()
    .max(2000, "Notes are too long (max 2000 characters)")
    .optional()
    .or(z.literal('')),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;
