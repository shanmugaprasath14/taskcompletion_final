import { useRef } from 'react';
import * as XLSX from 'xlsx';
import { Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTaskContext } from '@/context/TaskContext';
import { Task, Priority, Category, RecurrenceType } from '@/types/task';
import { useToast } from '@/hooks/use-toast';

const VALID_PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const VALID_CATEGORIES: Category[] = ['work', 'study', 'personal', 'health', 'other'];

function normalizeStr(val: unknown): string {
  return String(val ?? '').trim().toLowerCase();
}

function toDateStr(val: unknown): string {
  if (!val) return new Date().toISOString().split('T')[0];
  if (val instanceof Date) return val.toISOString().split('T')[0];
  const s = String(val).trim();
  // Try ISO / YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return isNaN(d.getTime()) ? new Date().toISOString().split('T')[0] : d.toISOString().split('T')[0];
}

function toTimeStr(val: unknown, fallback: string): string {
  if (!val) return fallback;
  const s = String(val).trim();
  if (/^\d{1,2}:\d{2}/.test(s)) return s.slice(0, 5);
  // Excel serial time
  const n = Number(s);
  if (!isNaN(n) && n >= 0 && n < 1) {
    const totalMin = Math.round(n * 1440);
    const h = Math.floor(totalMin / 60).toString().padStart(2, '0');
    const m = (totalMin % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }
  return fallback;
}

export function ExcelImportExport() {
  const { state, addTask } = useTaskContext();
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleExport = () => {
    const rows = state.tasks.map((t) => ({
      Title: t.title,
      Description: t.description,
      Date: t.date,
      'Start Time': t.startTime,
      'End Time': t.endTime,
      Priority: t.priority,
      Category: t.category,
      Completed: t.completed ? 'Yes' : 'No',
      Recurrence: t.recurrence,
      'Notify Before (min)': t.notifyBefore,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    // Auto-size columns
    const colWidths = Object.keys(rows[0] || {}).map((key) => ({
      wch: Math.max(key.length, ...rows.map((r) => String((r as any)[key] ?? '').length)) + 2,
    }));
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Tasks');
    XLSX.writeFile(wb, `TaskFlow_${new Date().toISOString().split('T')[0]}.xlsx`);

    toast({ title: '✅ Exported!', description: `${rows.length} tasks exported to Excel.` });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws);

        let imported = 0;
        rows.forEach((row) => {
          const title = String(row['Title'] ?? row['title'] ?? '').trim();
          if (!title) return;

          const priority = normalizeStr(row['Priority'] ?? row['priority']);
          const category = normalizeStr(row['Category'] ?? row['category']);
          const completed = normalizeStr(row['Completed'] ?? row['completed']);

          addTask({
            title,
            description: String(row['Description'] ?? row['description'] ?? ''),
            date: toDateStr(row['Date'] ?? row['date']),
            startTime: toTimeStr(row['Start Time'] ?? row['start_time'] ?? row['startTime'], '09:00'),
            endTime: toTimeStr(row['End Time'] ?? row['end_time'] ?? row['endTime'], '10:00'),
            priority: VALID_PRIORITIES.includes(priority as Priority) ? (priority as Priority) : 'medium',
            category: VALID_CATEGORIES.includes(category as Category) ? (category as Category) : 'other',
            completed: completed === 'yes' || completed === 'true',
            recurrence: (['daily', 'weekly', 'custom'].includes(
              normalizeStr(row['Recurrence'] ?? row['recurrence']),
            )
              ? normalizeStr(row['Recurrence'] ?? row['recurrence'])
              : 'none') as RecurrenceType,
            notifyBefore: Number(row['Notify Before (min)'] ?? row['notifyBefore'] ?? 15) || 15,
          });
          imported++;
        });

        toast({
          title: '✅ Imported!',
          description: `${imported} task${imported !== 1 ? 's' : ''} imported from Excel.`,
        });
      } catch (err) {
        toast({ title: '❌ Import failed', description: 'Could not parse the Excel file.', variant: 'destructive' });
      }

      // Reset input
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex gap-2">
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleImport}
        className="hidden"
      />
      <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()} className="gap-1.5">
        <Upload className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Import</span>
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExport}
        disabled={state.tasks.length === 0}
        className="gap-1.5"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Export</span>
      </Button>
    </div>
  );
}
