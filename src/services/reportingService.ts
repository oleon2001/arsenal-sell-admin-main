import { supabase } from '@/lib/supabase'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export class ReportingService {
  static async exportVisitsToExcel(
    visits: Visit[],
    filename: string = 'visitas.xlsx'
  ): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(
      visits.map(visit => ({
        'ID': visit.id,
        'Cliente': visit.customer?.name || '',
        'Usuario': visit.user?.full_name || '',
        'Propósito': visit.purpose,
        'Fecha Inicio': visit.started_at ? new Date(visit.started_at).toLocaleString() : '',
        'Fecha Fin': visit.finished_at ? new Date(visit.finished_at).toLocaleString() : '',
        'Notas': visit.notes || '',
        'Sincronizado': visit.is_synced ? 'Sí' : 'No',
      }))
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Visitas')
    XLSX.writeFile(workbook, filename)
  }

  static async exportCustomersToExcel(
    customers: Customer[],
    filename: string = 'clientes.xlsx'
  ): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(
      customers.map(customer => ({
        'Código': customer.code || '',
        'Nombre': customer.name,
        'Email': customer.email || '',
        'Teléfono': customer.phone || '',
        'Dirección': customer.address || '',
        'Latitud': customer.location?.coordinates[1] || '',
        'Longitud': customer.location?.coordinates[0] || '',
        'Fecha Creación': customer.created_at ? new Date(customer.created_at).toLocaleString() : '',
      }))
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Clientes')
    XLSX.writeFile(workbook, filename)
  }

  static async exportOrdersToExcel(
    orders: Order[],
    filename: string = 'pedidos.xlsx'
  ): Promise<void> {
    const worksheet = XLSX.utils.json_to_sheet(
      orders.map(order => ({
        'ID': order.id,
        'Cliente': order.customer?.name || '',
        'Usuario': order.user?.full_name || '',
        'Estado': order.status,
        'Subtotal': order.subtotal,
        'Impuestos': order.tax_total,
        'Descuentos': order.discount_total,
        'Total': order.grand_total,
        'Fecha': order.created_at ? new Date(order.created_at).toLocaleString() : '',
      }))
    )

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Pedidos')
    XLSX.writeFile(workbook, filename)
  }

  static async generatePDFReport(
    elementId: string,
    filename: string = 'reporte.pdf'
  ): Promise<void> {
    const element = document.getElementById(elementId)
    if (!element) throw new Error('Element not found')

    const canvas = await html2canvas(element, {
      scale: 2,
      logging: false,
      useCORS: true,
    })

    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    
    const imgWidth = 210
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
    pdf.save(filename)
  }

  static async getVisitSummaryReport(
    dateFrom: string,
    dateTo: string,
    userId?: string
  ): Promise<any> {
    const { data, error } = await supabase.rpc('get_visit_summary_report', {
      date_from: dateFrom,
      date_to: dateTo,
      user_id_filter: userId,
    })

    if (error) throw error
    return data
  }

  static async getSalesSummaryReport(
    dateFrom: string,
    dateTo: string,
    userId?: string
  ): Promise<any> {
    const { data, error } = await supabase.rpc('get_sales_summary_report', {
      date_from: dateFrom,
      date_to: dateTo,
      user_id_filter: userId,
    })

    if (error) throw error
    return data
  }
}
