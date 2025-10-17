import { useState } from 'react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Upload, File, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

interface FileUploadProps {
  industry?: 'manufacturing' | 'financial' | 'logistics' | 'energy' | 'retail'
  onUploadSuccess?: (data: any) => void
  onUploadError?: (error: string) => void
}

interface UploadedFile {
  id: string
  filename: string
  rows: number
  columns: string[]
  industry: string | null
  size_bytes: number
  created_at: string
}

export function FileUpload({ industry, onUploadSuccess, onUploadError }: FileUploadProps) {
  const { session } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<UploadedFile | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.csv')) {
        setError('Only CSV files are supported')
        return
      }

      // Validate file size (50MB max)
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB')
        return
      }

      setFile(selectedFile)
      setError(null)
      setUploadResult(null)
    }
  }

  const handleUpload = async () => {
    if (!file || !session) {
      setError('Please select a file and ensure you are logged in')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      if (industry) {
        formData.append('industry', industry)
      }

      const response = await fetch('/api/upload/csv', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        },
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Upload failed')
      }

      setUploadResult(data)
      setFile(null)

      // Call success callback
      if (onUploadSuccess) {
        onUploadSuccess(data)
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Upload failed'
      setError(errorMsg)

      // Call error callback
      if (onUploadError) {
        onUploadError(errorMsg)
      }
    } finally {
      setUploading(false)
    }
  }

  const handleReset = () => {
    setFile(null)
    setUploadResult(null)
    setError(null)
  }

  return (
    <Card className="bg-gray-900 border-gray-800 p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
            <Upload className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Upload CSV Data</h3>
            <p className="text-sm text-gray-400">
              Upload your {industry || 'custom'} data for analysis
            </p>
          </div>
        </div>

        {/* Upload Area */}
        {!uploadResult && (
          <div className="space-y-4">
            {/* File Input */}
            <div className="relative">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
                disabled={uploading}
              />
              <label
                htmlFor="csv-upload"
                className={`
                  block w-full p-8 border-2 border-dashed rounded-lg text-center cursor-pointer
                  transition-colors
                  ${file
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
                  }
                  ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {file ? (
                  <div className="space-y-2">
                    <File className="h-12 w-12 text-blue-400 mx-auto" />
                    <p className="text-white font-medium">{file.name}</p>
                    <p className="text-sm text-gray-400">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-12 w-12 text-gray-500 mx-auto" />
                    <p className="text-gray-300">Click to select CSV file</p>
                    <p className="text-sm text-gray-500">Maximum file size: 50MB</p>
                  </div>
                )}
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Upload Button */}
            {file && (
              <div className="flex gap-2">
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {uploading ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"></div>
                      Uploading...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Upload File
                    </span>
                  )}
                </Button>
                <Button
                  onClick={handleReset}
                  disabled={uploading}
                  variant="outline"
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Success Message */}
        {uploadResult && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/50 rounded-lg">
              <CheckCircle2 className="h-4 w-4 text-green-400 flex-shrink-0" />
              <p className="text-sm text-green-400">File uploaded successfully!</p>
            </div>

            {/* Upload Details */}
            <div className="space-y-3 p-4 bg-gray-800/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Filename:</span>
                <span className="text-white font-medium">{uploadResult.filename}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Rows:</span>
                <span className="text-white">{uploadResult.rows.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Columns:</span>
                <span className="text-white">{uploadResult.columns.length}</span>
              </div>
              {uploadResult.industry && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Industry:</span>
                  <span className="text-white capitalize">{uploadResult.industry}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Size:</span>
                <span className="text-white">
                  {(uploadResult.size_bytes / 1024).toFixed(2)} KB
                </span>
              </div>
            </div>

            {/* Column Names */}
            {uploadResult.columns.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-300">Detected Columns:</p>
                <div className="flex flex-wrap gap-2">
                  {uploadResult.columns.map((col, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Upload Another Button */}
            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Upload Another File
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
