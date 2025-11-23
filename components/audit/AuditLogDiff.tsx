'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

interface AuditLogDiffProps {
  before: Record<string, unknown>;
  after: Record<string, unknown>;
}

export function AuditLogDiff({ before, after }: AuditLogDiffProps) {
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);
  
  const getValueDisplay = (value: unknown): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'object') return JSON.stringify(value, null, 2);
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (value instanceof Date) return value.toLocaleString('pt-BR');
    return String(value);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-red-700">Antes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {Array.from(allKeys).map((key) => {
              const beforeValue = before[key];
              const afterValue = after[key];
              const changed = JSON.stringify(beforeValue) !== JSON.stringify(afterValue);
              
              return (
                <div key={key} className={changed ? 'bg-red-50 p-2 rounded' : ''}>
                  <div className="font-medium text-gray-700">{key}:</div>
                  <div className="text-gray-600 font-mono text-xs break-words">
                    {getValueDisplay(beforeValue)}
                  </div>
                </div>
              );
            })}
            {Object.keys(before).length === 0 && (
              <div className="text-gray-400 italic">(vazio)</div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-green-700">Depois</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {Array.from(allKeys).map((key) => {
              const beforeValue = before[key];
              const afterValue = after[key];
              const changed = JSON.stringify(beforeValue) !== JSON.stringify(afterValue);
              
              return (
                <div key={key} className={changed ? 'bg-green-50 p-2 rounded' : ''}>
                  <div className="font-medium text-gray-700">{key}:</div>
                  <div className="text-gray-600 font-mono text-xs break-words">
                    {getValueDisplay(afterValue)}
                  </div>
                </div>
              );
            })}
            {Object.keys(after).length === 0 && (
              <div className="text-gray-400 italic">(vazio)</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

