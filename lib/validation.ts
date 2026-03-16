import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(8, 'Confirm password must be at least 8 characters.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const chapterSelectionSchema = z.object({
  stateAssociation: z.string().trim().min(1, 'Select your state association.'),
  localChapter: z.string().trim().min(1, 'Select your local chapter.'),
});

export const detailsSchema = z.object({
  graduationYear: z
    .string()
    .trim()
    .regex(/^\d{4}$/, 'Enter a valid graduation year.'),
  role: z.string().trim().min(1, 'Select your role.'),
});

export const interestsSchema = z.object({
  interests: z.array(z.string()).min(1, 'Select at least one interest.'),
});
