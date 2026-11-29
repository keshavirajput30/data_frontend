import React, { useState, useEffect } from 'react';
import { useDataset } from '../context/DatasetContext';
import { api } from '../services/api';
import {
  Table2,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter
} from 'lucide-react';

export const DataPreview: React.FC = () => {
  const { datasetId, overview } = useDataset();

  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [visibleColumns, setVisibleColumns] = useState<string[]>([]);
  const [showColPicker, setShowColPicker] = useState<boolean>(false);

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (overview?.columns && visibleColumns.length === 0) {
      setVisibleColumns(overview.columns.map((c: any) => c.name));
    }
  }, [overview]);

  useEffect(() => {
    if (datasetId) {
      fetchPreview();
    }
  }, [datasetId, page, pageSize, sortColumn, sortDirection, searchQuery, visibleColumns]);

  const fetchPreview = async () => {
    if (!datasetId) return;
    setLoading(true);
    try {
      const res = await api.getPreview(datasetId, {
        page,
        page_size: pageSize,
        sort_column: sortColumn || undefined,
        sort_direction: sortDirection,
        columns: visibleColumns.length > 0 ? visibleColumns.join(',') : undefined,
        search: searchQuery || undefined,
      });
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch preview', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (columnName: string) => {
    if (sortColumn === columnName) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnName);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const toggleColumn = (colName: string) => {
    if (visibleColumns.includes(colName)) {
      if (visibleColumns.length > 1) {
        setVisibleColumns(visibleColumns.filter((c) => c !== colName));
      }
    } else {
      setVisibleColumns([...visibleColumns, colName]);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Table2 className="w-6 h-6 text-blue-600" /> Data Preview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse, sort, search, and inspect individual records across active dataset columns.
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center space-x-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search values..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white w-48 sm:w-60"
            />
          </div>

          {/* Column Visibility Selector */}
          <div className="relative">
            <button
              onClick={() => setShowColPicker(!showColPicker)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg flex items-center space-x-1.5 shadow-sm"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Columns ({visibleColumns.length})</span>
            </button>

            {showColPicker && overview && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-20 p-3 max-h-64 overflow-y-auto space-y-1 text-xs">
                <div className="font-bold text-slate-800 pb-1 border-b border-slate-100">
                  Toggle Columns
                </div>
                {overview.columns?.map((c: any) => (
                  <label key={c.name} className="flex items-center space-x-2 py-1 cursor-pointer hover:bg-slate-50 px-1 rounded">
                    <input
                      type="checkbox"
                      checked={visibleColumns.includes(c.name)}
                      onChange={() => toggleColumn(c.name)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="truncate text-slate-700">{c.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Page size */}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(parseInt(e.target.value));
              setPage(1);
            }}
            className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white text-slate-700"
          >
            <option value="10">10 / page</option>
            <option value="25">25 / page</option>
            <option value="50">50 / page</option>
            <option value="100">100 / page</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 sticky top-0">
              <tr>
                <th className="py-3 px-3.5 font-semibold text-[11px] text-slate-400 w-12 text-center">#</th>
                {data?.columns?.map((col: string) => (
                  <th
                    key={col}
                    onClick={() => handleSort(col)}
                    className="py-3 px-3.5 font-semibold whitespace-nowrap cursor-pointer hover:bg-slate-100/70 transition-colors group select-none"
                  >
                    <div className="flex items-center space-x-1.5">
                      <span className="group-hover:text-blue-600">{col}</span>
                      {sortColumn === col ? (
                        sortDirection === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-blue-600" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={data?.columns?.length ? data.columns.length + 1 : 5} className="py-12 text-center text-slate-400">
                    Loading records...
                  </td>
                </tr>
              ) : data?.rows?.length === 0 ? (
                <tr>
                  <td colSpan={data?.columns?.length ? data.columns.length + 1 : 5} className="py-12 text-center text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              ) : (
                data?.rows?.map((row: any, idx: number) => (
                  <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-2.5 px-3.5 text-[11px] text-slate-400 text-center font-mono">
                      {(page - 1) * pageSize + idx + 1}
                    </td>
                    {data?.columns?.map((col: string) => (
                      <td key={col} className="py-2.5 px-3.5 whitespace-nowrap">
                        {row[col] !== null && row[col] !== undefined ? (
                          String(row[col])
                        ) : (
                          <span className="text-slate-300 italic font-mono">null</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {data && (
          <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2 bg-slate-50/50">
            <div>
              Showing {Math.min((page - 1) * pageSize + 1, data.total_rows)} to{' '}
              {Math.min(page * pageSize, data.total_rows)} of {data.total_rows?.toLocaleString()} records
            </div>

            <div className="flex items-center space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="font-semibold text-slate-700 px-2">
                Page {page} of {data.total_pages}
              </span>

              <button
                disabled={page >= data.total_pages}
                onClick={() => setPage(page + 1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
