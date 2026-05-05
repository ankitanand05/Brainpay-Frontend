import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Eye, EyeOff, Info } from 'lucide-react';
import { useState } from 'react';
import { useConfigStore } from '@/stores/config.store';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

const schema = z.object({
  apiKey:  z.string().min(1, 'API key is required'),
  baseUrl: z.string().url('Must be a valid URL (http:// or https://)'),
});

type FormValues = z.infer<typeof schema>;

export function SettingsPage() {
  const { apiKey, baseUrl, setApiKey, setBaseUrl } = useConfigStore();
  const { success } = useToast();
  const [showKey, setShowKey] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { apiKey, baseUrl },
  });

  const save = (data: FormValues) => {
    setApiKey(data.apiKey);
    setBaseUrl(data.baseUrl);
    success('Settings saved', 'API key and backend URL updated');
  };

  return (
    <div className="max-w-xl space-y-5">
      <form onSubmit={handleSubmit(save)} className="space-y-5">
        {/* Connection */}
        <Card>
          <CardHeader><CardTitle>Backend Connection</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <Input
              label="Backend URL"
              placeholder="http://localhost:3000"
              hint="Base URL of the BrainPay NestJS service (no trailing slash)"
              error={errors.baseUrl?.message}
              {...register('baseUrl')}
            />
          </CardBody>
        </Card>

        {/* API Key */}
        <Card>
          <CardHeader><CardTitle>Authentication</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">
                API Key <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  className={cn(
                    'block w-full rounded-lg border px-3 py-2 pr-10 text-sm font-mono',
                    'focus:outline-none focus:ring-2 focus:ring-brand-500',
                    errors.apiKey ? 'border-red-400' : 'border-slate-300',
                  )}
                  placeholder="bp_test_key_..."
                  {...register('apiKey')}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.apiKey && <p className="text-xs text-red-600">{errors.apiKey.message}</p>}
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                The API key is sent as the <code className="font-mono">x-api-key</code> header on every request.
                Keys are configured via <code className="font-mono">VALID_API_KEYS</code> on the backend.
                This value is stored in <code className="font-mono">localStorage</code> on this device only.
              </span>
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />} disabled={!isDirty}>
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
}
