import { useCallback } from 'react';
import { generateCSV, generateJSON, downloadFile, getTimestamp } from '../utils/exportUtils';
import { toast } from 'sonner';

export function useExport<T extends object>(
  entityName: string,
  headers?: Partial<Record<keyof T, string>>
) {
  const toRecords = (data: T[]) => data.map((item) => ({ ...(item as object) })) as Record<string, unknown>[];

  const exportToCSV = useCallback(
    (data: T[]) => {
      try {
        if (data.length === 0) {
          toast.error('No data to export');
          return;
        }

        const csv = generateCSV(toRecords(data), headers as Record<string, string> | undefined);
        const filename = `${entityName}-${getTimestamp()}.csv`;
        downloadFile(csv, filename, 'text/csv;charset=utf-8;');
        toast.success(`Exported ${data.length} ${entityName} to CSV`);
      } catch (error) {
        console.error('Export to CSV failed:', error);
        toast.error('Failed to export CSV');
      }
    },
    [entityName, headers]
  );

  const exportToJSON = useCallback(
    (data: T[]) => {
      try {
        if (data.length === 0) {
          toast.error('No data to export');
          return;
        }

        const json = generateJSON(data);
        const filename = `${entityName}-${getTimestamp()}.json`;
        downloadFile(json, filename, 'application/json;charset=utf-8;');
        toast.success(`Exported ${data.length} ${entityName} to JSON`);
      } catch (error) {
        console.error('Export to JSON failed:', error);
        toast.error('Failed to export JSON');
      }
    },
    [entityName]
  );

  return {
    exportToCSV,
    exportToJSON,
  };
}
