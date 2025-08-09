import { useState } from 'react';
import { Mail, User, CheckCircle, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { validateLeadForm, ValidationError } from '@/lib/validation';
import { useLeadStore } from '@/lib/lead-store';

type FormState = {
  name: string;
  email: string;
  industry: string;
};

const DEFAULT_FORM: FormState = {
  name: '',
  email: '',
  industry: ''
};

const INDUSTRY_OPTIONS = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'Retail',
  'Manufacturing',
  'Consulting',
  'Other'
];

export const LeadForm = () => {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const { leads, addLead } = useLeadStore();

  const handleChange = (field: keyof FormState, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setErrors(prev => prev.filter(e => e.field !== field));
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateLeadForm(form);
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const response = await fetch('https://ytyopyznqpnylebzibby.supabase.co/functions/v1/clever-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0eW9weXpucXBueWxlYnppYmJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1NTI3NTUsImV4cCI6MjA3MDEyODc1NX0.nr9WV_ybqZ6PpWT6GjAQm0Bsdr-Q5IejEhToV34VY4E`
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) throw new Error('Submission failed');

      const lead = {
        ...form,
        submitted_at: new Date().toISOString()
      };

      await addLead(lead);
      setIsComplete(true);
      setForm(DEFAULT_FORM);
    } catch (error) {
      console.error('Submission error:', error);
    }
  };

  if (isComplete) {
    return <SuccessView count={leads.length} onReset={() => setIsComplete(false)} />;
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Join Our Network</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Register for exclusive access</p>
          </div>

          <form onSubmit={submitForm} className="space-y-4">
            <FormField
              icon={<User className="w-5 h-5" />}
              type="text"
              field="name"
              value={form.name}
              onChange={handleChange}
              error={errors.find(e => e.field === 'name')}
              placeholder="Full name"
            />

            <FormField
              icon={<Mail className="w-5 h-5" />}
              type="email"
              field="email"
              value={form.email}
              onChange={handleChange}
              error={errors.find(e => e.field === 'email')}
              placeholder="Email address"
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Industry
              </label>
              <Select
                value={form.industry}
                onValueChange={(val) => handleChange('industry', val)}
              >
                <SelectTrigger className={`w-full ${errors.some(e => e.field === 'industry') ? 'border-red-500' : ''}`}>
                  <div className="flex items-center">
                    <Building2 className="w-5 h-5 mr-2 text-gray-400" />
                    <SelectValue placeholder="Select industry" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRY_OPTIONS.map(option => (
                    <SelectItem key={option} value={option.toLowerCase()}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.some(e => e.field === 'industry') && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.find(e => e.field === 'industry')?.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full mt-6 h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Register Now
            </Button>
          </form>

          <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-6">
            Your information is secure and will not be shared
          </p>
        </div>
      </div>
    </div>
  );
};

const FormField = ({
  icon,
  type,
  field,
  value,
  onChange,
  error,
  placeholder
}: {
  icon: React.ReactNode;
  type: string;
  field: keyof FormState;
  value: string;
  onChange: (field: keyof FormState, value: string) => void;
  error?: ValidationError;
  placeholder: string;
}) => (
  <div className="space-y-1">
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      {field.charAt(0).toUpperCase() + field.slice(1)}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        {icon}
      </div>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(field, e.target.value)}
        className={`pl-10 ${error ? 'border-red-500' : ''}`}
        placeholder={placeholder}
      />
    </div>
    {error && <p className="text-sm text-red-500 mt-1">{error.message}</p>}
  </div>
);

const SuccessView = ({ count, onReset }: { count: number; onReset: () => void }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700">
    <div className="p-8 text-center">
      <div className="mx-auto w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-6">
        <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
      </div>
      
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
        Registration Complete!
      </h2>
      
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        You're position #{count} on our list
      </p>
      
      <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          We'll contact you soon with more information
        </p>
      </div>
      
      <Button
        onClick={onReset}
        variant="outline"
        className="w-full border-gray-300 dark:border-gray-600"
      >
        Register Another
      </Button>
    </div>
  </div>
);