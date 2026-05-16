import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, Printer, CheckCircle, XCircle } from 'lucide-react';

interface ExamResultCardProps {
  score: number;
  total: number;
  examTitle: string;
  attemptId: string;
  studentId: string;
  timestamp: string;
  needsGrading: boolean;
  attemptStatus: 'submitted' | 'auto_submitted' | 'terminated';
}

export const ExamResultCard = ({
  score,
  total,
  examTitle,
  attemptId,
  studentId,
  timestamp,
  needsGrading,
  attemptStatus,
}: ExamResultCardProps) => {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = percentage >= 50;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;

      // Header
      pdf.setFillColor(25, 103, 210);
      pdf.rect(0, 0, pageWidth, 35, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.text('KARATASI YA MATOKEO', pageWidth / 2, 20, { align: 'center' });

      // Reset text color
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(11);

      let yPos = 45;

      // Exam details
      pdf.setFontSize(12);
      pdf.text(`Mtihani: ${examTitle}`, margin, yPos);
      yPos += 7;
      pdf.text(`ID ya Mwanafunzi: ${studentId}`, margin, yPos);
      yPos += 7;
      pdf.text(`Tarehe: ${new Date(timestamp).toLocaleDateString('sw-TZ')}`, margin, yPos);
      yPos += 7;
      pdf.text(`Saa: ${new Date(timestamp).toLocaleTimeString('sw-TZ')}`, margin, yPos);
      yPos += 15;

      // Score Box
      pdf.setFillColor(25, 103, 210);
      pdf.rect(margin, yPos, pageWidth - 2 * margin, 30, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(28);
      pdf.text(
        `${score}/${total} (${percentage}%)`,
        pageWidth / 2,
        yPos + 18,
        { align: 'center' }
      );
      yPos += 40;

      // Status
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      const statusColor = passed ? [34, 197, 94] : [239, 68, 68];
      pdf.setTextColor(...statusColor);
      const statusText = passed ? 'UMEPITA ✓' : 'HAUJAPITA ✗';
      pdf.text(statusText, margin, yPos);
      yPos += 12;

      // Additional info
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      if (attemptStatus === 'auto_submitted') {
        pdf.text('⚠️ Mtihani umechakatliwa kwa otomati (muda umefika)', margin, yPos);
        yPos += 6;
      } else if (attemptStatus === 'terminated') {
        pdf.text('⚠️ Mtihani imesitizwa', margin, yPos);
        yPos += 6;
      }

      if (needsGrading) {
        pdf.setTextColor(217, 119, 6);
        pdf.text('📋 Baadhi ya maswali bado yanakaguliwa na mgeni', margin, yPos);
      }

      // Footer
      pdf.setFontSize(8);
      pdf.setTextColor(128, 128, 128);
      pdf.text(
        `Namba ya Mjadala: ${attemptId} | Kutengeneza: ${new Date().toLocaleString('sw-TZ')}`,
        pageWidth / 2,
        pageHeight - 8,
        { align: 'center' }
      );

      pdf.save(`Matokeo-${studentId}.pdf`);
    } catch (error) {
      console.error('PDF download failed:', error);
    }
  };

  return (
    <>
      <Card className="p-8 shadow-lg print:shadow-none print:border-0">
        <div className="text-center space-y-6">
          {/* Score Display */}
          <div>
            <div className="text-5xl font-bold text-primary mb-2">
              {score}/{total}
            </div>
            <div className="text-3xl font-semibold text-primary">
              {percentage}%
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center">
            <div className={`flex items-center gap-2 px-6 py-3 rounded-lg text-lg font-bold ${
              passed
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {passed ? (
                <CheckCircle className="h-6 w-6" />
              ) : (
                <XCircle className="h-6 w-6" />
              )}
              {passed ? 'UMEPITA' : 'HAUJAPITA'}
            </div>
          </div>

          {/* Details */}
          <div className="space-y-2 text-muted-foreground print:break-inside-avoid">
            <p className="text-base"><strong>Mtihani:</strong> {examTitle}</p>
            <p className="text-base"><strong>Mwanafunzi:</strong> {studentId}</p>
            <p className="text-base"><strong>Tarehe:</strong> {new Date(timestamp).toLocaleDateString('sw-TZ')}</p>
            <p className="text-base"><strong>Saa:</strong> {new Date(timestamp).toLocaleTimeString('sw-TZ')}</p>
            
            {attemptStatus === 'auto_submitted' && (
              <p className="text-amber-600 font-semibold text-base">⚠️ Mtihani umechakatliwa kwa otomati</p>
            )}
            {attemptStatus === 'terminated' && (
              <p className="text-red-600 font-semibold text-base">⚠️ Mtihani imesitizwa</p>
            )}
            {needsGrading && (
              <p className="text-amber-600 font-semibold text-base">
                📋 Baadhi ya maswali bado yanakaguliwa na mgeni
              </p>
            )}
          </div>
        </div>
      </Card>

      {/* Print & Download Buttons */}
      <div className="flex gap-3 mt-6 print:hidden">
        <Button
          onClick={handlePrint}
          variant="outline"
          className="flex-1 gap-2"
        >
          <Printer className="h-4 w-4" />
          Chapa Matokeo
        </Button>
        <Button
          onClick={handleDownloadPDF}
          className="flex-1 gap-2 bg-primary hover:bg-primary/90"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
      </div>
    </>
  );
};
