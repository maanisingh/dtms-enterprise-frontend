import { createFileRoute } from '@tanstack/react-router'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Settings as SettingsIcon, User, Bell, Globe, Palette } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export const Route = createFileRoute('/settings')({
  component: Settings,
})

function Settings() {
  const settingsSections = [
    {
      title: 'User Profile',
      icon: User,
      settings: [
        { name: 'Display Name', value: 'UK Government Admin' },
        { name: 'Email', value: 'admin@gov.uk' },
        { name: 'Role', value: 'Super Administrator' },
      ],
    },
    {
      title: 'Notifications',
      icon: Bell,
      settings: [
        { name: 'Crisis Alerts', value: 'Enabled', toggle: true },
        { name: 'System Updates', value: 'Enabled', toggle: true },
        { name: 'Email Notifications', value: 'Disabled', toggle: false },
      ],
    },
    {
      title: 'Regional Settings',
      icon: Globe,
      settings: [
        { name: 'Timezone', value: 'Europe/London (GMT)' },
        { name: 'Date Format', value: 'DD/MM/YYYY' },
        { name: 'Units', value: 'Metric' },
      ],
    },
    {
      title: 'Appearance',
      icon: Palette,
      settings: [
        { name: 'Theme', value: 'Dark Mode', toggle: true },
        { name: 'Color Scheme', value: 'Blue' },
        { name: 'Compact Mode', value: 'Disabled', toggle: false },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
            <p className="text-slate-400">
              Configure your DTMS platform preferences
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settingsSections.map((section, i) => (
          <Card key={i} className="border-slate-800 bg-slate-900/50 backdrop-blur p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
                <section.icon className="h-5 w-5 text-blue-500" />
              </div>
              <h2 className="text-xl font-semibold text-white">{section.title}</h2>
            </div>
            <div className="space-y-4">
              {section.settings.map((setting, j) => (
                <div key={j} className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{setting.name}</p>
                    {!setting.toggle && (
                      <p className="text-xs text-slate-400 mt-1">{setting.value}</p>
                    )}
                  </div>
                  {setting.toggle !== undefined && (
                    <Switch checked={setting.toggle} />
                  )}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-slate-800 bg-slate-900/50 backdrop-blur p-6 mt-6">
        <h2 className="text-xl font-semibold text-white mb-4">System Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-slate-800/50">
            <p className="text-sm text-slate-400 mb-1">Version</p>
            <p className="text-lg font-semibold text-white">1.0.0</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50">
            <p className="text-sm text-slate-400 mb-1">Classification</p>
            <p className="text-lg font-semibold text-white">OFFICIAL-SENSITIVE</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-800/50">
            <p className="text-sm text-slate-400 mb-1">Environment</p>
            <Badge variant="outline" className="border-green-600 text-green-500">
              Production
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  )
}
