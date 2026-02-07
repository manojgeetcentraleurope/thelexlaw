import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Save, X } from 'lucide-react';
import { 
  SPECIALIZATIONS, 
  COURT_LEVELS, 
  LANGUAGES, 
  INDIAN_STATES, 
  STATE_BAR_COUNCILS,
  PREMIUM_PLANS 
} from '@/data/lawyerOptions';

const lawyerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email').max(255),
  phone: z.string().regex(/^\+91[0-9]{10}$/, 'Phone must be +91 followed by 10 digits'),
  whatsapp: z.string().regex(/^\+91[0-9]{10}$/, 'WhatsApp must be +91 followed by 10 digits').optional().or(z.literal('')),
  bar_council_id: z.string().min(3, 'Bar council ID is required').max(50),
  state_bar_council: z.string().optional(),
  experience_years: z.coerce.number().min(0).max(60),
  specializations: z.array(z.string()).min(1, 'Select at least one specialization'),
  practice_areas: z.string().max(1000).optional(),
  court_levels: z.array(z.string()).optional(),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  city: z.string().min(2, 'City is required').max(100),
  state: z.string().min(2, 'State is required'),
  office_address: z.string().max(500).optional(),
  bio: z.string().max(2000).optional(),
  consultation_fee: z.coerce.number().min(0).max(100000),
  is_verified: z.boolean(),
  is_premium: z.boolean(),
  premium_plan: z.string().optional(),
  premium_start_date: z.string().optional(),
  premium_end_date: z.string().optional(),
  is_active: z.boolean(),
});

export type LawyerFormData = z.infer<typeof lawyerSchema>;

interface LawyerFormProps {
  initialData?: Partial<LawyerFormData>;
  onSubmit: (data: LawyerFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const LawyerForm = ({ initialData, onSubmit, onCancel, isLoading }: LawyerFormProps) => {
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>(
    initialData?.specializations || []
  );
  const [selectedCourtLevels, setSelectedCourtLevels] = useState<string[]>(
    initialData?.court_levels || []
  );
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    initialData?.languages || ['English', 'Hindi']
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LawyerFormData>({
    resolver: zodResolver(lawyerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '+91',
      whatsapp: '',
      bar_council_id: '',
      state_bar_council: '',
      experience_years: 0,
      specializations: [],
      practice_areas: '',
      court_levels: [],
      languages: ['English', 'Hindi'],
      city: '',
      state: '',
      office_address: '',
      bio: '',
      consultation_fee: 500,
      is_verified: false,
      is_premium: false,
      premium_plan: '',
      premium_start_date: '',
      premium_end_date: '',
      is_active: true,
      ...initialData,
    },
  });

  const isPremium = watch('is_premium');

  useEffect(() => {
    setValue('specializations', selectedSpecializations);
  }, [selectedSpecializations, setValue]);

  useEffect(() => {
    setValue('court_levels', selectedCourtLevels);
  }, [selectedCourtLevels, setValue]);

  useEffect(() => {
    setValue('languages', selectedLanguages);
  }, [selectedLanguages, setValue]);

  const toggleSpecialization = (spec: string) => {
    setSelectedSpecializations(prev =>
      prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]
    );
  };

  const toggleCourtLevel = (level: string) => {
    setSelectedCourtLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    );
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input id="name" {...register('name')} placeholder="Adv. Rajesh Kumar" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input id="email" type="email" {...register('email')} placeholder="lawyer@example.com" />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input id="phone" {...register('phone')} placeholder="+919876543210" />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp Number</Label>
            <Input id="whatsapp" {...register('whatsapp')} placeholder="+919876543210" />
            {errors.whatsapp && <p className="text-sm text-destructive">{errors.whatsapp.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Professional Details */}
      <Card>
        <CardHeader>
          <CardTitle>Professional Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bar_council_id">Bar Council Registration Number *</Label>
              <Input id="bar_council_id" {...register('bar_council_id')} placeholder="D/1234/2020" />
              {errors.bar_council_id && <p className="text-sm text-destructive">{errors.bar_council_id.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>State Bar Council</Label>
              <Select onValueChange={(v) => setValue('state_bar_council', v)} defaultValue={initialData?.state_bar_council}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Bar Council" />
                </SelectTrigger>
                <SelectContent>
                  {STATE_BAR_COUNCILS.map((council) => (
                    <SelectItem key={council} value={council}>{council}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_years">Years of Experience *</Label>
              <Input id="experience_years" type="number" {...register('experience_years')} min={0} max={60} />
              {errors.experience_years && <p className="text-sm text-destructive">{errors.experience_years.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="consultation_fee">Consultation Fee (₹) *</Label>
              <Input id="consultation_fee" type="number" {...register('consultation_fee')} min={0} />
              {errors.consultation_fee && <p className="text-sm text-destructive">{errors.consultation_fee.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Specializations *</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {SPECIALIZATIONS.map((spec) => (
                <div key={spec} className="flex items-center space-x-2">
                  <Checkbox
                    id={`spec-${spec}`}
                    checked={selectedSpecializations.includes(spec)}
                    onCheckedChange={() => toggleSpecialization(spec)}
                  />
                  <Label htmlFor={`spec-${spec}`} className="text-sm cursor-pointer">{spec}</Label>
                </div>
              ))}
            </div>
            {errors.specializations && <p className="text-sm text-destructive">{errors.specializations.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Court Levels</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {COURT_LEVELS.map((level) => (
                <div key={level} className="flex items-center space-x-2">
                  <Checkbox
                    id={`court-${level}`}
                    checked={selectedCourtLevels.includes(level)}
                    onCheckedChange={() => toggleCourtLevel(level)}
                  />
                  <Label htmlFor={`court-${level}`} className="text-sm cursor-pointer">{level}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Languages *</Label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {LANGUAGES.map((lang) => (
                <div key={lang} className="flex items-center space-x-2">
                  <Checkbox
                    id={`lang-${lang}`}
                    checked={selectedLanguages.includes(lang)}
                    onCheckedChange={() => toggleLanguage(lang)}
                  />
                  <Label htmlFor={`lang-${lang}`} className="text-sm cursor-pointer">{lang}</Label>
                </div>
              ))}
            </div>
            {errors.languages && <p className="text-sm text-destructive">{errors.languages.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="practice_areas">Practice Areas Description</Label>
            <Textarea
              id="practice_areas"
              {...register('practice_areas')}
              placeholder="Describe areas of practice in detail..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle>Location</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input id="city" {...register('city')} placeholder="Delhi" />
              {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>State *</Label>
              <Select onValueChange={(v) => setValue('state', v)} defaultValue={initialData?.state}>
                <SelectTrigger>
                  <SelectValue placeholder="Select State" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map((state) => (
                    <SelectItem key={state} value={state}>{state}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.state && <p className="text-sm text-destructive">{errors.state.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="office_address">Office Address</Label>
            <Textarea
              id="office_address"
              {...register('office_address')}
              placeholder="Complete office address..."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Bio */}
      <Card>
        <CardHeader>
          <CardTitle>Bio / Description</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            id="bio"
            {...register('bio')}
            placeholder="Write a detailed bio about the lawyer's experience, achievements, and expertise..."
            rows={5}
          />
          <p className="text-xs text-muted-foreground mt-1">Max 2000 characters</p>
        </CardContent>
      </Card>

      {/* Status & Verification */}
      <Card>
        <CardHeader>
          <CardTitle>Status & Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Active Status</Label>
              <p className="text-sm text-muted-foreground">Profile visible in directory</p>
            </div>
            <Switch {...register('is_active')} defaultChecked={initialData?.is_active ?? true} onCheckedChange={(v) => setValue('is_active', v)} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Verified</Label>
              <p className="text-sm text-muted-foreground">Show verification badge</p>
            </div>
            <Switch {...register('is_verified')} defaultChecked={initialData?.is_verified} onCheckedChange={(v) => setValue('is_verified', v)} />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Premium Member</Label>
              <p className="text-sm text-muted-foreground">Featured in search results</p>
            </div>
            <Switch {...register('is_premium')} defaultChecked={initialData?.is_premium} onCheckedChange={(v) => setValue('is_premium', v)} />
          </div>

          {isPremium && (
            <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label>Premium Plan</Label>
                <Select onValueChange={(v) => setValue('premium_plan', v)} defaultValue={initialData?.premium_plan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {PREMIUM_PLANS.map((plan) => (
                      <SelectItem key={plan.value} value={plan.value}>{plan.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="premium_start_date">Start Date</Label>
                <Input id="premium_start_date" type="date" {...register('premium_start_date')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="premium_end_date">End Date</Label>
                <Input id="premium_end_date" type="date" {...register('premium_end_date')} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Lawyer
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
