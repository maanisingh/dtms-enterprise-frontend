/**
 * Automated PDF Report Generator
 * Cabinet Office branding for UK government crisis reports
 */

import jsPDF from 'jspdf'
import 'jspdf-autotable'
import type { UserOptions } from 'jspdf-autotable'
import type { CriticalInfrastructure, InfrastructureRiskAssessment } from '../api/ordnance-survey'
import type { MetOfficeWarning } from '../api/met-office'
import type { CrimeData, MajorIncident } from '../api/uk-police'

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: UserOptions) => jsPDF
  }
}

export interface CrisisReportData {
  title: string
  date: string
  location: {
    name: string
    lat: number
    lng: number
  }
  severity: 'low' | 'medium' | 'high' | 'critical'
  summary: string
  weatherWarnings?: MetOfficeWarning[]
  infrastructureRisk?: InfrastructureRiskAssessment
  crimesData?: CrimeData[]
  majorIncidents?: MajorIncident[]
  recommendations: string[]
  authorizedBy: string
  classification: 'OFFICIAL' | 'OFFICIAL-SENSITIVE' | 'SECRET'
}

export class CabinetOfficeReportGenerator {
  private doc: jsPDF
  private pageWidth: number
  private pageHeight: number
  private margin = 20
  private currentY = 20

  // Cabinet Office Brand Colors
  private colors = {
    primary: '#0b0c0c', // GDS Black
    secondary: '#1d70b8', // GDS Blue
    accent: '#912b88', // GDS Purple
    success: '#00703c', // GDS Green
    warning: '#f47738', // GDS Orange
    critical: '#d4351c', // GDS Red
    text: '#0b0c0c',
    lightGrey: '#f3f2f1',
    midGrey: '#b1b4b6'
  }

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    this.pageWidth = this.doc.internal.pageSize.getWidth()
    this.pageHeight = this.doc.internal.pageSize.getHeight()
  }

  async generateCrisisReport(data: CrisisReportData): Promise<Blob> {
    // Page 1: Cover Page
    this.addCoverPage(data)

    // Page 2: Executive Summary
    this.doc.addPage()
    this.currentY = this.margin
    this.addExecutiveSummary(data)

    // Page 3: Infrastructure Risk Assessment
    if (data.infrastructureRisk) {
      this.doc.addPage()
      this.currentY = this.margin
      this.addInfrastructureRiskSection(data.infrastructureRisk)
    }

    // Page 4: Weather Warnings
    if (data.weatherWarnings && data.weatherWarnings.length > 0) {
      this.doc.addPage()
      this.currentY = this.margin
      this.addWeatherWarningsSection(data.weatherWarnings)
    }

    // Page 5: Security Incidents
    if (data.majorIncidents && data.majorIncidents.length > 0) {
      this.doc.addPage()
      this.currentY = this.margin
      this.addSecurityIncidentsSection(data.majorIncidents)
    }

    // Page 6: Recommendations
    this.doc.addPage()
    this.currentY = this.margin
    this.addRecommendationsSection(data)

    // Add footer to all pages
    const totalPages = this.doc.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      this.doc.setPage(i)
      this.addFooter(i, totalPages, data.classification)
    }

    return this.doc.output('blob')
  }

  private addCoverPage(data: CrisisReportData): void {
    // Cabinet Office Logo Area (placeholder)
    this.doc.setFillColor(this.colors.primary)
    this.doc.rect(0, 0, this.pageWidth, 40, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(24)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('HM GOVERNMENT', this.margin, 25)

    this.doc.setFontSize(14)
    this.doc.text('Cabinet Office', this.margin, 32)

    // Classification Banner
    const classificationColor = data.classification === 'SECRET' ? this.colors.critical :
                                data.classification === 'OFFICIAL-SENSITIVE' ? this.colors.warning :
                                this.colors.secondary

    this.doc.setFillColor(classificationColor)
    this.doc.rect(0, 50, this.pageWidth, 15, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(16)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(data.classification, this.pageWidth / 2, 60, { align: 'center' })

    // Title Section
    this.doc.setTextColor(this.colors.text)
    this.doc.setFontSize(32)
    this.doc.setFont('helvetica', 'bold')
    const titleLines = this.doc.splitTextToSize(data.title, this.pageWidth - 2 * this.margin)
    this.doc.text(titleLines, this.pageWidth / 2, 100, { align: 'center' })

    // Severity Badge
    const severityY = 100 + titleLines.length * 12
    const severityColor = data.severity === 'critical' ? this.colors.critical :
                         data.severity === 'high' ? this.colors.warning :
                         data.severity === 'medium' ? this.colors.accent :
                         this.colors.success

    this.doc.setFillColor(severityColor)
    this.doc.roundedRect(this.pageWidth / 2 - 30, severityY, 60, 12, 3, 3, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(14)
    this.doc.text(data.severity.toUpperCase(), this.pageWidth / 2, severityY + 8, { align: 'center' })

    // Metadata
    this.doc.setTextColor(this.colors.text)
    this.doc.setFontSize(12)
    this.doc.setFont('helvetica', 'normal')

    const metadataY = severityY + 40
    this.doc.text(`Location: ${data.location.name}`, this.margin, metadataY)
    this.doc.text(`Coordinates: ${data.location.lat.toFixed(4)}, ${data.location.lng.toFixed(4)}`, this.margin, metadataY + 8)
    this.doc.text(`Date: ${data.date}`, this.margin, metadataY + 16)
    this.doc.text(`Authorized By: ${data.authorizedBy}`, this.margin, metadataY + 24)

    // Summary Box
    const summaryY = metadataY + 40
    this.doc.setFillColor(this.colors.lightGrey)
    this.doc.roundedRect(this.margin, summaryY, this.pageWidth - 2 * this.margin, 60, 5, 5, 'F')

    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text('Executive Summary', this.margin + 5, summaryY + 10)

    this.doc.setFontSize(11)
    this.doc.setFont('helvetica', 'normal')
    const summaryLines = this.doc.splitTextToSize(data.summary, this.pageWidth - 2 * this.margin - 10)
    this.doc.text(summaryLines, this.margin + 5, summaryY + 18)
  }

  private addExecutiveSummary(data: CrisisReportData): void {
    this.addSectionTitle('EXECUTIVE SUMMARY')

    this.doc.setFontSize(11)
    this.doc.setFont('helvetica', 'normal')
    const summaryLines = this.doc.splitTextToSize(data.summary, this.pageWidth - 2 * this.margin)
    this.doc.text(summaryLines, this.margin, this.currentY)
    this.currentY += summaryLines.length * 6 + 10

    // Key Metrics
    this.addSubsectionTitle('Key Metrics')

    const metricsData = [
      ['Metric', 'Value'],
      ['Severity Level', data.severity.toUpperCase()],
      ['Location', data.location.name],
      ['Weather Warnings', (data.weatherWarnings?.length || 0).toString()],
      ['Major Incidents', (data.majorIncidents?.length || 0).toString()],
      ['Infrastructure Risk Score', data.infrastructureRisk ? `${data.infrastructureRisk.riskScore}/100` : 'N/A']
    ]

    this.doc.autoTable({
      startY: this.currentY,
      head: [metricsData[0]],
      body: metricsData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: this.colors.secondary, textColor: 255 },
      styles: { fontSize: 10 },
      margin: { left: this.margin, right: this.margin }
    })

    this.currentY = (this.doc as any).lastAutoTable.finalY + 10
  }

  private addInfrastructureRiskSection(risk: InfrastructureRiskAssessment): void {
    this.addSectionTitle('INFRASTRUCTURE RISK ASSESSMENT')

    // Risk Score
    this.doc.setFontSize(11)
    this.doc.text(`Overall Risk Score: ${risk.riskScore}/100 (${risk.riskLevel.toUpperCase()})`, this.margin, this.currentY)
    this.currentY += 8

    // Progress bar for risk score
    const barWidth = this.pageWidth - 2 * this.margin
    const barHeight = 10
    this.doc.setFillColor(this.colors.lightGrey)
    this.doc.rect(this.margin, this.currentY, barWidth, barHeight, 'F')

    const riskColor = risk.riskLevel === 'critical' ? this.colors.critical :
                     risk.riskLevel === 'high' ? this.colors.warning :
                     risk.riskLevel === 'medium' ? this.colors.accent :
                     this.colors.success

    this.doc.setFillColor(riskColor)
    this.doc.rect(this.margin, this.currentY, (barWidth * risk.riskScore) / 100, barHeight, 'F')
    this.currentY += 20

    // Dependencies
    this.addSubsectionTitle('Infrastructure Dependencies')

    const dependenciesData = [
      ['Category', 'Sites'],
      ['Power', risk.dependencies.power.toString()],
      ['Water', risk.dependencies.water.toString()],
      ['Transport', risk.dependencies.transport.toString()],
      ['Communications', risk.dependencies.communications.toString()]
    ]

    this.doc.autoTable({
      startY: this.currentY,
      head: [dependenciesData[0]],
      body: dependenciesData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: this.colors.secondary, textColor: 255 },
      styles: { fontSize: 10 },
      margin: { left: this.margin, right: this.margin }
    })

    this.currentY = (this.doc as any).lastAutoTable.finalY + 10

    // Population at Risk
    this.doc.setFontSize(11)
    this.doc.text(`Population at Risk: ${risk.populationAtRisk.toLocaleString()}`, this.margin, this.currentY)
    this.currentY += 10

    // Critical Infrastructure List
    if (risk.criticalInfrastructure.length > 0) {
      this.addSubsectionTitle('Critical Infrastructure Sites')

      const infraData = [
        ['Name', 'Type', 'Criticality', 'Population Served']
      ]

      risk.criticalInfrastructure.slice(0, 10).forEach(infra => {
        infraData.push([
          infra.name,
          infra.type.replace('-', ' '),
          infra.criticality,
          (infra.population_served || 0).toLocaleString()
        ])
      })

      this.doc.autoTable({
        startY: this.currentY,
        head: [infraData[0]],
        body: infraData.slice(1),
        theme: 'grid',
        headStyles: { fillColor: this.colors.secondary, textColor: 255 },
        styles: { fontSize: 9 },
        margin: { left: this.margin, right: this.margin }
      })

      this.currentY = (this.doc as any).lastAutoTable.finalY + 10
    }
  }

  private addWeatherWarningsSection(warnings: MetOfficeWarning[]): void {
    this.addSectionTitle('METEOROLOGICAL WARNINGS')

    const warningsData = [
      ['Type', 'Level', 'Affected Areas', 'Valid Until']
    ]

    warnings.forEach(warning => {
      const level = ['', 'Yellow', 'Amber', 'Red', 'National Emergency'][warning.level]
      warningsData.push([
        warning.type,
        level,
        warning.affectedAreas.slice(0, 3).join(', '),
        new Date(warning.validTo).toLocaleString()
      ])
    })

    this.doc.autoTable({
      startY: this.currentY,
      head: [warningsData[0]],
      body: warningsData.slice(1),
      theme: 'grid',
      headStyles: { fillColor: this.colors.secondary, textColor: 255 },
      styles: { fontSize: 9 },
      margin: { left: this.margin, right: this.margin }
    })

    this.currentY = (this.doc as any).lastAutoTable.finalY + 10
  }

  private addSecurityIncidentsSection(incidents: MajorIncident[]): void {
    this.addSectionTitle('SECURITY INCIDENTS')

    incidents.forEach(incident => {
      this.doc.setFillColor(this.colors.lightGrey)
      this.doc.roundedRect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, 45, 3, 3, 'F')

      this.doc.setFontSize(12)
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(incident.title, this.margin + 5, this.currentY + 8)

      this.doc.setFontSize(10)
      this.doc.setFont('helvetica', 'normal')
      this.doc.text(`Type: ${incident.type} | Severity: ${incident.severity}/5 | Status: ${incident.status}`,
                    this.margin + 5, this.currentY + 15)

      const descLines = this.doc.splitTextToSize(incident.description, this.pageWidth - 2 * this.margin - 10)
      this.doc.text(descLines, this.margin + 5, this.currentY + 22)

      this.doc.text(`Casualties: ${incident.casualties.confirmed} confirmed, ${incident.casualties.estimated} estimated`,
                    this.margin + 5, this.currentY + 38)

      this.currentY += 50
    })
  }

  private addRecommendationsSection(data: CrisisReportData): void {
    this.addSectionTitle('RECOMMENDATIONS')

    data.recommendations.forEach((rec, index) => {
      this.doc.setFontSize(11)
      this.doc.setFont('helvetica', 'bold')
      this.doc.text(`${index + 1}.`, this.margin, this.currentY)

      this.doc.setFont('helvetica', 'normal')
      const recLines = this.doc.splitTextToSize(rec, this.pageWidth - 2 * this.margin - 10)
      this.doc.text(recLines, this.margin + 8, this.currentY)

      this.currentY += recLines.length * 6 + 6
    })
  }

  private addSectionTitle(title: string): void {
    this.doc.setFillColor(this.colors.secondary)
    this.doc.rect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, 10, 'F')

    this.doc.setTextColor(255, 255, 255)
    this.doc.setFontSize(14)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(title, this.margin + 3, this.currentY + 7)

    this.doc.setTextColor(this.colors.text)
    this.currentY += 15
  }

  private addSubsectionTitle(title: string): void {
    this.doc.setFontSize(12)
    this.doc.setFont('helvetica', 'bold')
    this.doc.text(title, this.margin, this.currentY)
    this.currentY += 8
  }

  private addFooter(pageNumber: number, totalPages: number, classification: string): void {
    const footerY = this.pageHeight - 15

    // Classification
    this.doc.setFontSize(9)
    this.doc.setFont('helvetica', 'bold')
    this.doc.setTextColor(this.colors.critical)
    this.doc.text(classification, this.margin, footerY)

    // Page Number
    this.doc.setTextColor(this.colors.midGrey)
    this.doc.text(`Page ${pageNumber} of ${totalPages}`, this.pageWidth / 2, footerY, { align: 'center' })

    // Timestamp
    this.doc.text(`Generated: ${new Date().toLocaleString()}`, this.pageWidth - this.margin, footerY, { align: 'right' })

    this.doc.setTextColor(this.colors.text)
  }

  async downloadReport(data: CrisisReportData, filename?: string): Promise<void> {
    const blob = await this.generateCrisisReport(data)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename || `crisis-report-${Date.now()}.pdf`
    link.click()
    URL.revokeObjectURL(url)
  }
}

export const reportGenerator = new CabinetOfficeReportGenerator()
