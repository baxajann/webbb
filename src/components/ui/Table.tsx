import React from 'react';
import { InboxIcon } from 'lucide-react';

interface Column<T> {
  key: string;
  header: string;
  render?: (value: unknown, row: T) => React.ReactNode;
  width?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  keyExtractor: (row: T) => string;
  emptyMessage?: string;
  emptyDescription?: string;
}

function Table<T>({ columns, data, loading, keyExtractor, emptyMessage = 'Нет данных', emptyDescription }: TableProps<T>) {
  if (loading) {
    return (
      <div className="tbl-wrapper">
        <div style={{ padding: '1rem' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 8 }} />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="tbl-wrapper">
        <div className="empty-state">
          <div className="empty-state-icon">
            <InboxIcon size={28} />
          </div>
          <p className="empty-state-title">{emptyMessage}</p>
          {emptyDescription && <p className="empty-state-desc">{emptyDescription}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="tbl-wrapper">
      <table className="tbl">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr key={keyExtractor(row)}>
              {columns.map(col => (
                <td key={col.key}>
                  {col.render
                    ? col.render((row as Record<string, unknown>)[col.key], row)
                    : String((row as Record<string, unknown>)[col.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
