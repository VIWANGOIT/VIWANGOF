import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Upload, CheckCircle, AlertCircle, Download, Loader } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

interface Question {
  question_text: string;
  question_type: 'mcq' | 'true_false' | 'short_answer' | 'long_answer' | 'matching';
  options: any;
  correct_answer: string;
  marks: number;
  position: number;
}

interface UploadStats {
  total: number;
  successful: number;
  failed: number;
  errors: string[];
}

interface QuestionUploadManagerProps {
  examId: string;
  onUploadComplete: (questions: Question[]) => void;
}

export const QuestionUploadManager = ({
  examId,
  onUploadComplete,
}: QuestionUploadManagerProps) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stats, setStats] = useState<UploadStats | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateQuestion = (
    q: any,
    index: number
  ): { valid: boolean; error?: string } => {
    if (!q.question_text?.trim()) {
      return { valid: false, error: `Row ${index + 1}: Missing question text` };
    }
    if (!q.question_type) {
      return { valid: false, error: `Row ${index + 1}: Missing question type` };
    }
    if (!q.correct_answer?.toString().trim()) {
      return {
        valid: false,
        error: `Row ${index + 1}: Missing correct answer`,
      };
    }
    if (!q.marks || q.marks <= 0) {
      return { valid: false, error: `Row ${index + 1}: Invalid marks` };
    }
    return { valid: true };
  };

  const parseExcelFile = (file: File): Promise<Question[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(worksheet);

          const questions: Question[] = [];
          const errors: string[] = [];
          let successful = 0;

          rows.forEach((row: any, index: number) => {
            const validation = validateQuestion(row, index);
            if (!validation.valid) {
              errors.push(validation.error || `Row ${index + 1}: Invalid data`);
              return;
            }

            const question: Question = {
              question_text: row.question_text.trim(),
              question_type: row.question_type.toLowerCase(),
              options:
                row.question_type === 'matching'
                  ? {
                      left: (row.options_left || '').split('|').filter(Boolean),
                      right: (row.options_right || '').split('|').filter(Boolean),
                    }
                  : (row.options || '')
                      .split('|')
                      .filter((o: string) => o.trim()),
              correct_answer: row.correct_answer.toString().trim(),
              marks: parseInt(row.marks) || 1,
              position: successful + 1,
            };

            questions.push(question);
            successful += 1;
            setProgress((successful / rows.length) * 100);
          });

          if (questions.length === 0) {
            reject(new Error('Hakuna maswali yenye mipango inayofaa.'));
          } else {
            if (errors.length > 0) {
              toast.warning(`${errors.length} maswali yalikataliwa.`);
              console.error('Validation errors:', errors);
            }
            resolve(questions);
          }
        } catch (error: any) {
          reject(new Error(`File parse error: ${error.message}`));
        }
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;

    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
    ];

    if (!validTypes.some((type) => file.type.includes(type))) {
      toast.error('Tafadhali chagua faili la Excel (.xlsx) au CSV.');
      return;
    }

    setUploading(true);
    setProgress(0);
    setStats(null);

    try {
      const questions = await parseExcelFile(file);

      setStats({
        total: questions.length,
        successful: questions.length,
        failed: 0,
        errors: [],
      });

      onUploadComplete(questions);
      toast.success(`${questions.length} maswali yamechakatiliwa kwa mafanikio!`);
    } catch (error: any) {
      toast.error(error.message);
      setStats({
        total: 0,
        successful: 0,
        failed: 1,
        errors: [error.message],
      });
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        question_text: 'Mfano wa Swali la MCQ?',
        question_type: 'mcq',
        options: 'Chaguo A|Chaguo B|Chaguo C|Chaguo D',
        correct_answer: 'Chaguo A',
        marks: 1,
      },
      {
        question_text: 'Kweli au Uongo: Dunia ni spherical?',
        question_type: 'true_false',
        options: 'True|False',
        correct_answer: 'True',
        marks: 1,
      },
      {
        question_text: 'Jibu swali fupi hapa',
        question_type: 'short_answer',
        options: '',
        correct_answer: 'Jibu la kuzamiliwa',
        marks: 2,
      },
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Questions');
    XLSX.write(wb, {
      bookType: 'xlsx',
      type: 'binary',
      filename: 'questions_template.xlsx',
    });
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 border-2 border-dashed">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <Upload className="h-12 w-12 text-muted-foreground" />
          </div>

          <div>
            <h3 className="text-lg font-semibold">Upload Maswali</h3>
            <p className="text-sm text-muted-foreground">
              Tumia Excel (.xlsx) au CSV file
            </p>
          </div>

          <div className="flex gap-3 justify-center flex-wrap">
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="gap-2"
            >
              {uploading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Inachakatiliwa...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Chagua Faili
                </>
              )}
            </Button>
            <Button onClick={downloadTemplate} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Download Template
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.csv,.xls"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
            className="hidden"
          />
        </div>

        {uploading && (
          <div className="mt-6 space-y-2">
            <p className="text-sm text-muted-foreground">
              {Math.round(progress)}% Inahitaji kuchakatiliwa
            </p>
            <Progress value={progress} className="h-2" />
          </div>
        )}
      </Card>

      {stats && (
        <Card
          className={`p-6 ${
            stats.failed === 0
              ? 'bg-green-50 border-green-200'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {stats.failed === 0 ? (
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1">
              <p className="font-semibold">
                {stats.successful} kati ya {stats.total} maswali yameloaded kwa
                mafanikio
              </p>
              {stats.errors.length > 0 && (
                <ul className="mt-2 text-sm space-y-1">
                  {stats.errors.slice(0, 5).map((err, i) => (
                    <li key={i} className="text-muted-foreground">
                      • {err}
                    </li>
                  ))}
                  {stats.errors.length > 5 && (
                    <li className="text-muted-foreground">
                      ... na {stats.errors.length - 5} zaidi
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
