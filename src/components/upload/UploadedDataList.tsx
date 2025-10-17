import { useState, useEffect } from 'react'
import { Card } from '../ui/card'
import { Button } from '../ui/button'
import { FileText, Download, Trash2, Calendar, Database } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface UploadedFile {
  id: string
  filename: string
  file_type: string
  size_bytes: number
  industry: string | null
  metadata: {
    rows?: number
    columns?: string[]
  }
  created_at: string
}

interface UploadedDataListProps {
  industry?: string
  refreshTrigger?: number
}

export function UploadedDataList({ industry, refreshTrigger }: UploadedDataListProps) {
  const { session } = useAuth()
  const [uploads, setUploads] = useState<UploadedFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUploads = async () => {
    if (!session) return

    setLoading(true)
    setError(null)

    try {
      const url = industry
        ? `/api/upload/list?industry=${industry}`
        : '/api/upload/list'

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to fetch uploads')
      }

      setUploads(data.uploads || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load uploads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUploads()
  }, [session, industry, refreshTrigger])

  const handleDelete = async (id: string) => {
    if (!session) return
    if (!confirm('Are you sure you want to delete this file?')) return

    try {
      const response = await fetch(`/api/upload/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to delete')
      }

      // Refresh list
      fetchUploads()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete file')
    }
  }

  const handleDownload = async (id: string, filename: string) => {
    if (!session) return

    try {
      const response = await fetch(`/api/upload/${id}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to download')
      }

      // Convert data to CSV
      if (data.data && data.data.length > 0) {
        const headers = Object.keys(data.data[0])
        const csv = [
          headers.join(','),
          ...data.data.map((row: any) =>
            headers.map(h => JSON.stringify(row[h] ?? '')).join(',')
          )
        ].join('\n')

        // Download
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to download file')
    }
  }

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="text-center text-gray-400">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
          <p className="mt-2">Loading uploads...</p>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <p className="text-center text-red-400">{error}</p>
      </Card>
    )
  }

  if (uploads.length === 0) {
    return (
      <Card className="bg-gray-900 border-gray-800 p-6">
        <div className="text-center text-gray-400">
          <FileText className="h-12 w-12 mx-auto mb-3 text-gray-600" />
          <p>No uploaded files yet</p>
          <p className="text-sm mt-1">Upload a CSV file to get started</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Uploaded Files</h3>
          <span className="text-sm text-gray-400">{uploads.length} files</span>
        </div>

        <div className="space-y-2">
          {uploads.map((upload) => (
            <div
              key={upload.id}
              className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-blue-600/20 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{upload.filename}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Database className="h-3 w-3" />
                      {upload.metadata.rows?.toLocaleString() || 0} rows
                    </span>
                    {upload.industry && (
                      <span className="px-2 py-0.5 bg-gray-700 rounded capitalize">
                        {upload.industry}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(upload.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDownload(upload.id, upload.filename)}
                  className="border-gray-700 hover:bg-gray-700"
                >
                  <Download className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(upload.id)}
                  className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
