import { Bell, BellRing, ExternalLink, Download, Volume2, VolumeX, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAdminNotifications } from '@/hooks/useAdminNotifications';

const copy = {
  checking: 'Checking notification permissions on this device…',
  enabled: 'This phone’s delivery test was acknowledged for this workspace.',
  registered: 'This phone is subscribed. Receive and confirm a test before relying on alerts.',
  prompt: 'Allow notifications to receive workspace alerts on this phone.',
  denied: 'Notifications are blocked. Allow them in your phone or browser settings, then retry.',
  unsupported: 'Push alerts are not supported in this browser. Try an updated Home Screen app or Chrome.',
  'workspace-required': 'Choose a workspace before registering this phone.',
  'login-required': 'Sign in to manage this phone’s alerts.',
  'install-required': 'Add this app to your Home Screen and open it there to enable alerts.',
  'not-configured': 'Push notification setup is not complete yet.',
  'open-in-new-tab': 'Open admin in its own tab or from your Home Screen to enable alerts.',
  error: 'This phone could not be registered. Check the connection and retry.',
};

export default function NotificationSettings({ workspaceId }: { workspaceId?: string }) {
  const alerts = useAdminNotifications(workspaceId);
  const subscribed = Boolean(alerts.subscriptionId && ['registered', 'enabled'].includes(alerts.status));
  const testing = ['requesting', 'acknowledging'].includes(alerts.testStatus);
  const canConfirm = subscribed && alerts.canAcknowledgeTest && Boolean(alerts.testId) && ['received', 'error'].includes(alerts.testStatus);

  return <Card className="border-primary/20 shadow-soft">
    <CardContent className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3"><div className="rounded-md bg-primary/10 p-2 text-primary">{alerts.status === 'enabled' ? <BellRing className="h-5 w-5" aria-hidden /> : <Bell className="h-5 w-5" aria-hidden />}</div><div><h2 className="font-semibold">Phone alerts for this workspace</h2><p className="mt-1 max-w-xl text-sm text-muted-foreground" role="status">{copy[alerts.status]}</p></div></div>
        <div className="flex flex-wrap gap-2">
          {alerts.canInstall && !alerts.installed && <Button variant="outline" onClick={() => void alerts.install()}><Download className="mr-2 h-4 w-4" aria-hidden />Install app</Button>}
          {alerts.status === 'prompt' && <Button onClick={() => void alerts.enable()}>Enable alerts</Button>}
          {['denied', 'error', 'not-configured'].includes(alerts.status) && <Button variant="outline" onClick={() => void alerts.retry()}>Check again</Button>}
          {alerts.status === 'open-in-new-tab' && <Button asChild variant="outline"><a href="/admin" target="_blank" rel="noreferrer"><ExternalLink className="mr-2 h-4 w-4" aria-hidden />Open admin</a></Button>}
          {subscribed && <Button variant="outline" onClick={() => void alerts.disable()}>Disconnect this phone</Button>}
        </div>
      </div>

      {!alerts.installed && <details className="border-t border-border pt-4" open={alerts.status === 'install-required'}><summary className="cursor-pointer py-2 text-sm font-medium">Add the workspace app to your phone</summary>{alerts.ios ? <ol className="ml-5 list-decimal space-y-2 pt-2 text-sm text-muted-foreground"><li>Open this page in Safari on iPhone or iPad.</li><li>Tap Share, then Add to Home Screen.</li><li>Open the new Home Screen icon, sign in, and tap Enable alerts. Web Push requires iOS or iPadOS 16.4 or later.</li></ol> : <div className="space-y-3 pt-2 text-sm text-muted-foreground"><p><strong className="font-medium text-foreground">Android:</strong> open admin in Chrome, choose Install app or Add to Home screen from the browser menu, then launch its icon and enable alerts.</p><p><strong className="font-medium text-foreground">iPhone/iPad:</strong> open in Safari, choose Share → Add to Home Screen, then launch its icon. Requires iOS/iPadOS 16.4 or later.</p></div>}</details>}

      {subscribed && <div className="space-y-3 border-t border-border pt-4"><h3 className="text-sm font-medium">Verify this phone</h3><p className="text-sm text-muted-foreground">Request a test, check your phone’s notification area, and confirm only after you receive it. A queued test is not proof of delivery or sound.</p><div className="flex flex-wrap gap-2"><Button disabled={testing} onClick={() => void alerts.sendTest()}>{alerts.testStatus === 'requesting' ? 'Requesting test…' : 'Send test notification'}</Button>{alerts.testId && <Button variant="outline" disabled={testing || !canConfirm} onClick={() => void alerts.acknowledgeTest()}><CheckCircle2 className="mr-2 h-4 w-4" aria-hidden />I received the test</Button>}</div><p className="text-sm text-muted-foreground" aria-live="polite">{alerts.testStatus === 'waiting' ? 'Test requested. Open its notification to unlock confirmation here.' : alerts.testStatus === 'received' ? 'The test reached this app or was opened from a notification. Confirm receipt when you have checked your phone.' : alerts.testStatus === 'acknowledging' ? 'Saving your confirmation…' : alerts.testStatus === 'verified' ? 'Your test confirmation was saved for this workspace and phone.' : ''}</p></div>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div><h3 className="text-sm font-medium">Optional sound while the app is open</h3><p className="mt-1 max-w-xl text-sm text-muted-foreground">Tap to enable a short app sound for this session. Background sound is controlled by your phone; Silent or Focus modes can mute it.</p>{alerts.audioStatus === 'unavailable' && <p className="mt-1 text-sm text-muted-foreground">App sound could not start. Check the device volume or try again.</p>}</div><Button variant="outline" onClick={() => alerts.audioStatus === 'enabled' ? alerts.disableAudio() : void alerts.enableAudio()}>{alerts.audioStatus === 'enabled' ? <><VolumeX className="mr-2 h-4 w-4" aria-hidden />Turn off app sound</> : <><Volume2 className="mr-2 h-4 w-4" aria-hidden />Enable and preview sound</>}</Button></div>

      {alerts.latestAlert && <div className="border border-primary/25 bg-primary/5 p-3" role="status"><p className="text-sm font-medium">{alerts.latestAlert.title}</p><p className="mt-1 text-sm text-muted-foreground">{alerts.latestAlert.body}</p><a className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4" href={alerts.latestAlert.path}>Open workspace alert</a></div>}
      {alerts.error && <p role="alert" className="text-sm text-destructive">{alerts.error}</p>}
    </CardContent>
  </Card>;
}
