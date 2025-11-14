import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiConfig } from '../apiConfig';

interface ExportFile {
  filename: string;
  size_mb: number;
  created_at: string;
  modified_at: string;
}

interface TableInfo {
  name: string;
  columns: string[];
  column_count: number;
}

const ExcelManager: React.FC = () => {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [exportHistory, setExportHistory] = useState<ExportFile[]>([]);
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importTable, setImportTable] = useState('');
  const [importMode, setImportMode] = useState<'append' | 'replace' | 'update'>('append');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<any>(null);

  useEffect(() => {
    fetchTables();
    fetchExportHistory();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await axios.get(`${apiConfig.baseURL}/api/excel/tables`);
      setTables(response.data.tables || []);
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    }
  };

  const fetchExportHistory = async () => {
    try {
      const response = await axios.get(`${apiConfig.baseURL}/api/excel/history`);
      setExportHistory(response.data.files || []);
    } catch (error) {
      console.error('Failed to fetch export history:', error);
    }
  };

  const handleExportSingle = async (tableName: string) => {
    try {
      setLoading(true);
      setProgress({ stage: 'starting', table: tableName });

      const response = await axios.post(`${apiConfig.baseURL}/api/excel/export/table`, {
        table_name: tableName
      });

      setProgress({ stage: 'completed', success: true });
      alert(`Successfully exported ${tableName}`);
      fetchExportHistory();
    } catch (error: any) {
      console.error('Export failed:', error);
      setProgress({ stage: 'error', error: error.message });
      alert(`Export failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(null), 3000);
    }
  };

  const handleExportMultiple = async () => {
    if (selectedTables.length === 0) {
      alert('Please select at least one table');
      return;
    }

    try {
      setLoading(true);
      setProgress({ stage: 'starting', tables: selectedTables.length });

      const response = await axios.post(`${apiConfig.baseURL}/api/excel/export/multiple`, {
        table_names: selectedTables
      });

      setProgress({ stage: 'completed', success: true });
      alert(`Successfully exported ${selectedTables.length} tables`);
      fetchExportHistory();
      setSelectedTables([]);
    } catch (error: any) {
      console.error('Export failed:', error);
      setProgress({ stage: 'error', error: error.message });
      alert(`Export failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(null), 3000);
    }
  };

  const handleExportAll = async () => {
    try {
      setLoading(true);
      setProgress({ stage: 'starting', tables: tables.length });

      const response = await axios.get(`${apiConfig.baseURL}/api/excel/export/all-tables`);

      setProgress({ stage: 'completed', success: true });
      alert(`Successfully exported all ${tables.length} tables`);
      fetchExportHistory();
    } catch (error: any) {
      console.error('Export failed:', error);
      setProgress({ stage: 'error', error: error.message });
      alert(`Export failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(null), 3000);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      alert('Please select a file to import');
      return;
    }

    if (!importTable) {
      alert('Please select a target table');
      return;
    }

    try {
      setLoading(true);
      setProgress({ stage: 'uploading' });

      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await axios.post(
        `${apiConfig.baseURL}/api/excel/import?table_name=${importTable}&mode=${importMode}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setProgress({ stage: 'completed', success: true, data: response.data });
      alert(`Successfully imported ${response.data.inserted} rows into ${importTable}`);
      setSelectedFile(null);
    } catch (error: any) {
      console.error('Import failed:', error);
      setProgress({ stage: 'error', error: error.message });
      alert(`Import failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(null), 3000);
    }
  };

  const handleDownload = async (filename: string) => {
    try {
      const response = await axios.get(
        `${apiConfig.baseURL}/api/excel/downloads/${filename}`,
        { responseType: 'blob' }
      );

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Download failed:', error);
      alert('Download failed');
    }
  };

  const handleDelete = async (filename: string) => {
    if (!confirm(`Delete ${filename}?`)) return;

    try {
      await axios.delete(`${apiConfig.baseURL}/api/excel/downloads/${filename}`);
      alert('File deleted');
      fetchExportHistory();
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Delete failed');
    }
  };

  const toggleTableSelection = (tableName: string) => {
    setSelectedTables(prev =>
      prev.includes(tableName)
        ? prev.filter(t => t !== tableName)
        : [...prev, tableName]
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Excel Data Manager</h1>
        <p className="text-gray-600">Dynamic export and import of database tables</p>
      </div>

      {/* Progress Indicator */}
      {progress && (
        <div className={`mb-6 p-4 rounded-lg ${
          progress.stage === 'error' ? 'bg-red-100 border-red-300' :
          progress.stage === 'completed' ? 'bg-green-100 border-green-300' :
          'bg-blue-100 border-blue-300'
        } border-2`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">
                {progress.stage === 'error' ? '❌ Error' :
                 progress.stage === 'completed' ? '✅ Completed' :
                 '⏳ Processing...'}
              </p>
              <p className="text-sm">
                {progress.error || progress.message || `Stage: ${progress.stage}`}
              </p>
            </div>
            {loading && progress.stage !== 'completed' && progress.stage !== 'error' && (
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">📤 Export Data</h2>

          {/* Export All Button */}
          <button
            onClick={handleExportAll}
            disabled={loading}
            className="w-full mb-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50"
          >
            📊 Export All Tables
          </button>

          {/* Export Selected Button */}
          {selectedTables.length > 0 && (
            <button
              onClick={handleExportMultiple}
              disabled={loading}
              className="w-full mb-4 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded transition-colors disabled:opacity-50"
            >
              Export Selected ({selectedTables.length})
            </button>
          )}

          {/* Tables List */}
          <div className="max-h-96 overflow-y-auto border rounded">
            {tables.map((table) => (
              <div
                key={table.name}
                className="border-b last:border-b-0 p-3 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedTables.includes(table.name)}
                      onChange={() => toggleTableSelection(table.name)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <p className="font-semibold text-gray-800">{table.name}</p>
                      <p className="text-xs text-gray-500">
                        {table.column_count} columns
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleExportSingle(table.name)}
                    disabled={loading}
                    className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1 rounded transition-colors disabled:opacity-50"
                  >
                    Export
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Import Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">📥 Import Data</h2>

          <div className="space-y-4">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Excel File
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              {selectedFile && (
                <p className="text-sm text-gray-600 mt-1">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                </p>
              )}
            </div>

            {/* Target Table */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Table
              </label>
              <select
                value={importTable}
                onChange={(e) => setImportTable(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select table...</option>
                {tables.map((table) => (
                  <option key={table.name} value={table.name}>
                    {table.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Import Mode */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Import Mode
              </label>
              <select
                value={importMode}
                onChange={(e) => setImportMode(e.target.value as any)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="append">Append (add new rows)</option>
                <option value="replace">Replace (delete all & insert)</option>
                <option value="update">Update (update by ID)</option>
              </select>
            </div>

            {/* Import Button */}
            <button
              onClick={handleImport}
              disabled={loading || !selectedFile || !importTable}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded transition-colors disabled:opacity-50"
            >
              Import Data
            </button>
          </div>
        </div>
      </div>

      {/* Export History */}
      <div className="mt-6 bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">📁 Export History</h2>

        {exportHistory.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No exported files yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Filename</th>
                  <th className="text-left py-2 px-4">Size</th>
                  <th className="text-left py-2 px-4">Created</th>
                  <th className="text-right py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {exportHistory.map((file) => (
                  <tr key={file.filename} className="border-b hover:bg-gray-50">
                    <td className="py-2 px-4 font-mono text-sm">{file.filename}</td>
                    <td className="py-2 px-4">{file.size_mb} MB</td>
                    <td className="py-2 px-4 text-sm text-gray-600">
                      {new Date(file.created_at).toLocaleString()}
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        onClick={() => handleDownload(file.filename)}
                        className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1 rounded mr-2"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDelete(file.filename)}
                        className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExcelManager;
