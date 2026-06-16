import React, { useState, useMemo } from 'react';
import { Search, Download, Printer, ChevronLeft, ChevronRight } from 'lucide-react';

export const DataTable = ({ headers, data = [], searchKeys = [], renderRow }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  // 1. Search Logic
  const filteredData = useMemo(() => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    return data.filter(item => {
      return searchKeys.some(key => {
        const val = item[key];
        return val != null && String(val).toLowerCase().includes(query);
      });
    });
  }, [data, searchQuery, searchKeys]);

  // 2. Pagination Logic
  const totalPages = Math.ceil(filteredData.length / rowsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredData.slice(start, end);
  }, [filteredData, currentPage, rowsPerPage]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to page 1 on new search
  };

  // 3. Export CSV Logic
  const exportCSV = () => {
    if (data.length === 0) return;
    const headersCSV = headers.filter(h => h).join(',');
    const rowsCSV = filteredData.map(item => {
      return searchKeys.map(key => {
        const val = item[key];
        return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
      }).join(',');
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headersCSV, ...rowsCSV].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "report_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 4. Print Logic
  const printReport = () => {
    window.print();
  };

  return (
    <div>
      <div className="table-header-control">
        {searchKeys.length > 0 ? (
          <div className="search-container">
            <Search />
            <input
              type="text"
              placeholder="Search records..."
              className="form-input"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
        ) : <div />}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary btn-icon" title="Export CSV" onClick={exportCSV}>
            <Download size={18} /> CSV
          </button>
          <button className="btn btn-secondary btn-icon" title="Print" onClick={printReport}>
            <Printer size={18} /> Print
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row, index) => renderRow(row, index))
            ) : (
              <tr>
                <td colSpan={headers.length} style={{ textAlign: 'center', padding: '32px', color: 'hsl(var(--text-muted))' }}>
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="pagination-panel">
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'hsl(var(--text-muted))' }}>
              Showing {Math.min(filteredData.length, (currentPage - 1) * rowsPerPage + 1)}-{Math.min(filteredData.length, currentPage * rowsPerPage)} of {filteredData.length} entries
            </span>
            <div className="pagination-btn-group">
              <button
                className="pagination-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                <ChevronLeft size={16} style={{ verticalAlign: 'middle' }} /> Previous
              </button>
              <button
                className="pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              >
                Next <ChevronRight size={16} style={{ verticalAlign: 'middle' }} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
