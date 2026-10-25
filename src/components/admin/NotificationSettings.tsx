import { Bell, BellRing, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAdminNotifications } from '@/hooks/useAdminNotifications';

const copy = {
  checking: 'Checking this phone…',
  error: 'Alerts could not be enabled. Check your connection and try again.',
  enabled: 'Booking alerts are on for this phone.',
  prompt: 'Turn on alerts to hear about new bookings.',
  denied: 'Alerts are blocked. Allow notifications in your browser settings.',
  unsupported: 'This browser does not support booking alerts.',
  'not-configured': 'Background phone alerts are not configured yet.',
  'open-in-new-tab': 'Open the site in its own tab or from your home screen to enable alerts.',
};

export default function NotificationSettings() {
  const { status, enable } = useAdminNotifications();
  return (
    <Card className="border-primary/20 shadow-soft">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-md bg-primary/10 p-2 text-primary">
            {status === 'enabled' ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          </div>
          <div>
            <p className="font-semibold">Phone booking alerts</p>
            <p className="text-sm text-muted-foreground">{copy[status]}</p>
          </div>
        </div>
        {(status === 'prompt' || status === 'error') && <Button onClick={() => void enable()}>{status === 'error' ? 'Retry alerts' : 'Enable alerts'}</Button>}
        {status === 'open-in-new-tab' && (
          <Button asChild variant="outline">
            <a href="/admin" target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Open admin</a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}