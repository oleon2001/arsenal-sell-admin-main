import React, { useState, useRef } from 'react'
import { Upload, X, Image, FileText } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import toast from 'react-hot-toast'

interface PhotoUploaderProps {
  onUpload: (urls: string[]) => void
  maxFiles?: number
  maxSize?: number // in MB
  acceptedTypes?: string[]
  bucket?: string
  folder?: string
}

interface UploadedFile {
  file: File
  preview: string
  status: 'uploading' | 'completed' | 'error'
  url?: string
  error?: string
}

const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  onUpload,
  maxFiles = 5,
  maxSize = 5, // 5MB
  acceptedTypes = ['image/jpeg', 'image/png', 'image/jpg'],
  bucket = 'evidence-photos',
  folder = '',
}) => {
  const { user } = useAuth()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return

    const newFiles = Array.from(selectedFiles).map(file => {
      // Validate file type
      if (!acceptedTypes.includes(file.type)) {
        toast.error(`Tipo de archivo no soportado: ${file.type}`)
        return null
      }

      // Validate file size
      if (file.size > maxSize * 1024 * 1024) {
        toast.error(`El archivo ${file.name} es muy grande. Máximo ${maxSize}MB`)
        return null
      }

      return {
        file,
        preview: URL.createObjectURL(file),
        status: 'uploading' as const,
      }
    }).filter(Boolean) as UploadedFile[]

    // Check max files limit
    if (files.length + newFiles.length > maxFiles) {
      toast.error(`Máximo ${maxFiles} archivos permitidos`)
      return
    }

    setFiles(prev => [...prev, ...newFiles])

    // Start uploading
    newFiles.forEach(uploadFile)
  }

  const uploadFile = async (fileData: UploadedFile) => {
    try {
      const { file } = fileData
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `${user?.company_id}/${user?.id}/${folder}${fileName}`.replace('//', '/')

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (error) throw error

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path)

      setFiles(prev => prev.map(f => 
        f.file === file 
          ? { ...f, status: 'completed', url: publicUrl }
          : f
      ))

      // Update parent component
      const completedFiles = files.filter(f => f.status === 'completed').map(f => f.url!).filter(Boolean)
      onUpload([...completedFiles, publicUrl])

    } catch (error: any) {
      console.error('Upload error:', error)
      setFiles(prev => prev.map(f => 
        f.file === fileData.file 
          ? { ...f, status: 'error', error: error.message }
          : f
      ))
      toast.error(`Error al subir ${fileData.file.name}`)
    }
  }

  const removeFile = (fileToRemove: UploadedFile) => {
    // Revoke preview URL to prevent memory leaks
    if (fileToRemove.preview) {
      URL.revokeObjectURL(fileToRemove.preview)
    }

    setFiles(prev => {
      const newFiles = prev.filter(f => f !== fileToRemove)
      const completedUrls = newFiles
        .filter(f => f.status === 'completed')
        .map(f => f.url!)
        .filter(Boolean)
      onUpload(completedUrls)
      return newFiles
    })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      {/* Upload area */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-gray-400'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-600 mb-1">
          Haz clic para seleccionar archivos o arrastra aquí
        </p>
        <p className="text-sm text-gray-500">
          Máximo {maxFiles} archivos, {maxSize}MB cada uno
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Formatos: {acceptedTypes.map(type => type.split('/')[1]).join(', ')}
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={acceptedTypes.join(',')}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* Files list */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Archivos seleccionados:</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((fileData, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  {fileData.file.type.startsWith('image/') ? (
                    <img
                      src={fileData.preview}
                      alt={fileData.file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Status overlay */}
                  {fileData.status === 'uploading' && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    </div>
                  )}
                  
                  {fileData.status === 'error' && (
                    <div className="absolute inset-0 bg-red-500 bg-opacity-50 flex items-center justify-center">
                      <X className="w-6 h-6 text-white" />
                    </div>
                  )}
                  
                  {fileData.status === 'completed' && (
                    <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                      <Image className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                
                {/* Remove button */}
                <button
                  onClick={() => removeFile(fileData)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
                
                {/* File name */}
                <p className="mt-1 text-xs text-gray-600 truncate" title={fileData.file.name}>
                  {fileData.file.name}
                </p>
                
                {/* Error message */}
                {fileData.error && (
                  <p className="text-xs text-red-600 mt-1">{fileData.error}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PhotoUploader