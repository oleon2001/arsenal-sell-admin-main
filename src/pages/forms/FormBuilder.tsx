import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Edit, 
  Trash2, 
  FileText, 
  Eye,
  Copy,
  Settings,
  GripVertical,
} from 'lucide-react'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { FormTemplate, FormField, FormSchema } from '@/types'
import toast from 'react-hot-toast'

const FormBuilder: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [editingForm, setEditingForm] = useState<FormTemplate | null>(null)
  const [previewForm, setPreviewForm] = useState<FormTemplate | null>(null)

  // Mock data - replace with real API calls
  const forms: FormTemplate[] = [
    {
        id: '1',
        name: 'Encuesta de Satisfacción',
        schema: {
            title: 'Encuesta de Satisfacción del Cliente',
            description: 'Ayúdanos a mejorar nuestro servicio',
            fields: [
                {
                    id: '1',
                    type: 'rating',
                    label: '¿Cómo calificarías nuestro servicio?',
                    required: true,
                },
                {
                    id: '2',
                    type: 'textarea',
                    label: 'Comentarios adicionales',
                    required: false,
                    placeholder: 'Escribe tus comentarios aquí...',
                },
            ],
        },
        created_at: new Date().toISOString(),
        company_id: ''
    },
    {
        id: '2',
        name: 'Formulario de Auditoría',
        schema: {
            title: 'Auditoría de Punto de Venta',
            description: 'Evaluación del estado del punto de venta',
            fields: [
                {
                    id: '1',
                    type: 'select',
                    label: 'Estado del local',
                    required: true,
                    options: ['Excelente', 'Bueno', 'Regular', 'Malo'],
                },
                {
                    id: '2',
                    type: 'checkbox',
                    label: 'Productos en stock',
                    required: true,
                    options: ['Producto A', 'Producto B', 'Producto C'],
                },
            ],
        },
        created_at: new Date().toISOString(),
        company_id: ''
    },
  ]

  const handleEditForm = (form: FormTemplate) => {
    setEditingForm(form)
    setIsFormModalOpen(true)
  }

  const handleDeleteForm = async (formId: string) => {
    if (window.confirm('¿Estás seguro de eliminar este formulario?')) {
      // Implement delete form logic
      toast.success('Formulario eliminado')
    }
  }

  const handleCopyForm = async (formId: string) => {
    try {
      // Implement copy form logic
      toast.success('Formulario copiado')
    } catch (error) {
      toast.error('Error al copiar formulario')
    }
  }

  const columns: ColumnDef<FormTemplate>[] = [
    {
      accessorKey: 'name',
      header: 'Formulario',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">
              {row.original.schema.fields.length} campos
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'schema.title',
      header: 'Título',
      cell: ({ getValue }) => getValue() || 'Sin título',
    },
    {
      id: 'fields_count',
      header: 'Campos',
      cell: ({ row }) => (
        <Badge variant="info" size="sm">
          {row.original.schema.fields.length}
        </Badge>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Creado',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setPreviewForm(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Vista Previa
          </button>
          <button
            onClick={() => handleCopyForm(row.original.id)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Copiar
          </button>
          <button
            onClick={() => handleEditForm(row.original)}
            className="text-green-600 hover:text-green-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteForm(row.original.id)}
            className="text-red-600 hover:text-red-700 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Constructor de Formularios</h1>
          <p className="text-gray-600">
            Crea formularios personalizados para tus visitas y auditorías
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingForm(null)
            setIsFormModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Formulario
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Formularios</p>
              <p className="text-2xl font-bold text-gray-900">{forms.length}</p>
            </div>
            <FileText className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Respuestas (30 días)</p>
              <p className="text-2xl font-bold text-gray-900">156</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Más Usado</p>
              <p className="text-lg font-bold text-gray-900">Satisfacción</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tasa Completado</p>
              <p className="text-2xl font-bold text-gray-900">87%</p>
            </div>
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Forms table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Mis Formularios
            </h2>
            <input
              type="text"
              placeholder="Buscar formularios..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={forms.filter(form => 
              form.name.toLowerCase().includes(search.toLowerCase()) ||
              form.schema.title.toLowerCase().includes(search.toLowerCase())
            )}
            columns={columns}
            isLoading={false}
          />
        </div>
      </div>

      {/* Form builder modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false)
          setEditingForm(null)
        }}
        title={editingForm ? 'Editar Formulario' : 'Nuevo Formulario'}
        size="full"
      >
        <FormBuilderEditor
          form={editingForm}
          onClose={() => {
            setIsFormModalOpen(false)
            setEditingForm(null)
          }}
          onSave={() => {
            setIsFormModalOpen(false)
            setEditingForm(null)
          }}
        />
      </Modal>

      {/* Preview modal */}
      {previewForm && (
        <Modal
          isOpen={!!previewForm}
          onClose={() => setPreviewForm(null)}
          title={`Vista Previa: ${previewForm.name}`}
          size="lg"
        >
          <FormPreview form={previewForm} />
        </Modal>
      )}
    </div>
  )
}

const FormBuilderEditor: React.FC<{
  form?: FormTemplate | null
  onClose: () => void
  onSave: () => void
}> = ({ form, onClose, onSave }) => {
  const [formData, setFormData] = useState<FormSchema>({
    title: form?.schema.title || '',
    description: form?.schema.description || '',
    fields: form?.schema.fields || [],
  })

  const [formName, setFormName] = useState(form?.name || '')
  const [isLoading, setIsLoading] = useState(false)

  const fieldTypes = [
    { value: 'text', label: 'Texto' },
    { value: 'number', label: 'Número' },
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Teléfono' },
    { value: 'textarea', label: 'Área de Texto' },
    { value: 'select', label: 'Lista Desplegable' },
    { value: 'radio', label: 'Opción Única' },
    { value: 'checkbox', label: 'Opción Múltiple' },
    { value: 'date', label: 'Fecha' },
    { value: 'rating', label: 'Calificación' },
  ]

  const addField = () => {
    const newField: FormField = {
      id: Date.now().toString(),
      type: 'text',
      label: 'Nuevo Campo',
      required: false,
    }
    setFormData({
      ...formData,
      fields: [...formData.fields, newField],
    })
  }

  const updateField = (index: number, field: FormField) => {
    const updatedFields = [...formData.fields]
    updatedFields[index] = field
    setFormData({
      ...formData,
      fields: updatedFields,
    })
  }

  const removeField = (index: number) => {
    setFormData({
      ...formData,
      fields: formData.fields.filter((_, i) => i !== index),
    })
  }

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const items = Array.from(formData.fields)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    setFormData({
      ...formData,
      fields: items,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Implement form save logic
      toast.success(form ? 'Formulario actualizado' : 'Formulario creado')
      onSave()
    } catch (error) {
      toast.error('Error al guardar formulario')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
      {/* Editor */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Configuración del Formulario</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Formulario
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Nombre interno del formulario"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Título
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Título que verán los usuarios"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Descripción del formulario"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Campos</h3>
            <button
              onClick={addField}
              className="inline-flex items-center px-3 py-1 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Agregar Campo
            </button>
          </div>

          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="fields">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                  {formData.fields.map((field, index) => (
                    <Draggable key={field.id} draggableId={field.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="bg-gray-50 p-4 rounded-lg border"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div {...provided.dragHandleProps} className="cursor-move">
                              <GripVertical className="w-5 h-5 text-gray-400" />
                            </div>
                            <button
                              onClick={() => removeField(index)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <FieldEditor
                            field={field}
                            onChange={(updatedField) => updateField(index, updatedField)}
                            fieldTypes={fieldTypes}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {isLoading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Vista Previa</h3>
        <FormPreview form={{ id: 'preview', name: formName, schema: formData, created_at: '' }} />
      </div>
    </div>
  )
}

const FieldEditor: React.FC<{
  field: FormField
  onChange: (field: FormField) => void
  fieldTypes: Array<{ value: string; label: string }>
}> = ({ field, onChange, fieldTypes }) => {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Tipo de Campo
          </label>
          <select
            value={field.type}
            onChange={(e) => onChange({ ...field, type: e.target.value as any })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
          >
            {fieldTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center">
          <label className="flex items-center text-xs text-gray-700">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onChange({ ...field, required: e.target.checked })}
              className="mr-1 h-3 w-3"
            />
            Campo requerido
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Etiqueta
        </label>
        <input
          type="text"
          value={field.label}
          onChange={(e) => onChange({ ...field, label: e.target.value })}
          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
        />
      </div>

      {field.type === 'text' || field.type === 'textarea' ? (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Placeholder
          </label>
          <input
            type="text"
            value={field.placeholder || ''}
            onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
          />
        </div>
      ) : null}

      {['select', 'radio', 'checkbox'].includes(field.type) ? (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Opciones (una por línea)
          </label>
          <textarea
            value={(field.options || []).join('\n')}
            onChange={(e) => onChange({ 
              ...field, 
              options: e.target.value.split('\n').filter(Boolean) 
            })}
            rows={3}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
            placeholder="Opción 1&#10;Opción 2&#10;Opción 3"
          />
        </div>
      ) : null}
    </div>
  )
}

const FormPreview: React.FC<{ form: FormTemplate }> = ({ form }) => {
  const [responses, setResponses] = useState<Record<string, any>>({})

  const handleFieldChange = (fieldId: string, value: any) => {
    setResponses(prev => ({ ...prev, [fieldId]: value }))
  }

  const renderField = (field: FormField) => {
    const commonProps = {
      key: field.id,
      required: field.required,
      className: "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent",
    }

    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
        return (
          <input
            {...commonProps}
            type={field.type}
            placeholder={field.placeholder}
            value={responses[field.id] || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        )
      
      case 'number':
        return (
          <input
            {...commonProps}
            type="number"
            placeholder={field.placeholder}
            value={responses[field.id] || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        )
      
      case 'textarea':
        return (
          <textarea
            {...commonProps}
            rows={3}
            placeholder={field.placeholder}
            value={responses[field.id] || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        )
      
      case 'select':
        return (
          <select
            {...commonProps}
            value={responses[field.id] || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          >
            <option value="">Seleccionar...</option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        )
      
      case 'radio':
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <label key={option} className="flex items-center">
                <input
                  type="radio"
                  name={field.id}
                  value={option}
                  checked={responses[field.id] === option}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  className="mr-2"
                />
                {option}
              </label>
            ))}
          </div>
        )
      
      case 'checkbox':
        return (
          <div className="space-y-2">
            {field.options?.map((option) => (
              <label key={option} className="flex items-center">
                <input
                  type="checkbox"
                  checked={(responses[field.id] || []).includes(option)}
                  onChange={(e) => {
                    const current = responses[field.id] || []
                    const updated = e.target.checked
                      ? [...current, option]
                      : current.filter((item: string) => item !== option)
                    handleFieldChange(field.id, updated)
                  }}
                  className="mr-2"
                />
                {option}
              </label>
            ))}
          </div>
        )
      
      case 'date':
        return (
          <input
            {...commonProps}
            type="date"
            value={responses[field.id] || ''}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
          />
        )
      
      case 'rating':
        return (
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => handleFieldChange(field.id, rating)}
                className={`w-8 h-8 rounded-full ${
                  responses[field.id] >= rating
                    ? 'bg-yellow-400 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                ★
              </button>
            ))}
          </div>
        )
      
      default:
        return <div className="text-gray-500">Campo no soportado: {field.type}</div>
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg border">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">{form.schema.title}</h2>
        {form.schema.description && (
          <p className="text-gray-600 mt-2">{form.schema.description}</p>
        )}
      </div>

      <form className="space-y-6">
        {form.schema.fields.map((field) => (
          <div key={field.id}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {renderField(field)}
          </div>
        ))}
        
        <div className="pt-4">
          <button
            type="button"
            className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Enviar
          </button>
        </div>
      </form>
    </div>
  )
}

export default FormBuilder