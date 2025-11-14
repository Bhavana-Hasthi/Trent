import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiConfig } from '../apiConfig';

interface ApprovalRequest {
  id: number;
  approval_id: string;
  agent_id: string;
  agent_name: string;
  action_type: string;
  action_description?: string;
  proposed_action: any;
  reasoning?: string;
  confidence_score: number;
  impact_level: string;
  estimated_cost: number;
  affected_entities?: any;
  status: string;
  priority: string;
  created_at: string;
  expires_at?: string;
  reviewed_by?: string;
  review_notes?: string;
  reviewed_at?: string;
}

const ApprovalDashboard: React.FC = () => {
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<ApprovalRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [reviewerName, setReviewerName] = useState(localStorage.getItem('userName') || '');

  useEffect(() => {
    fetchRequests();
    // Refresh every 30 seconds
    const interval = setInterval(fetchRequests, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = filter === 'all' ? {} : { status: filter };
      const response = await axios.get(`${apiConfig.baseURL}/api/hitl/requests`, { params });
      setRequests(response.data);
    } catch (error) {
      console.error('Failed to fetch approval requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (approvalId: string) => {
    if (!reviewNotes.trim() || !reviewerName.trim()) {
      alert('Please provide your name and review notes');
      return;
    }

    try {
      await axios.post(`${apiConfig.baseURL}/api/hitl/requests/${approvalId}/approve`, {
        decision: 'APPROVE',
        review_notes: reviewNotes,
        reviewed_by: reviewerName
      });

      alert('Request approved successfully!');
      setSelectedRequest(null);
      setReviewNotes('');
      fetchRequests();
    } catch (error) {
      console.error('Failed to approve request:', error);
      alert('Failed to approve request');
    }
  };

  const handleReject = async (approvalId: string) => {
    if (!reviewNotes.trim() || !reviewerName.trim()) {
      alert('Please provide your name and reason for rejection');
      return;
    }

    try {
      await axios.post(`${apiConfig.baseURL}/api/hitl/requests/${approvalId}/reject`, {
        decision: 'REJECT',
        review_notes: reviewNotes,
        reviewed_by: reviewerName
      });

      alert('Request rejected');
      setSelectedRequest(null);
      setReviewNotes('');
      fetchRequests();
    } catch (error) {
      console.error('Failed to reject request:', error);
      alert('Failed to reject request');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'HIGH':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'NORMAL':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'LOW':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'CRITICAL':
        return 'text-red-600 font-bold';
      case 'HIGH':
        return 'text-orange-600 font-semibold';
      case 'MEDIUM':
        return 'text-yellow-600';
      case 'LOW':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Human-in-the-Loop Approvals</h1>
        <p className="text-gray-600">Review and approve AI agent actions</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2">
        {['pending', 'approved', 'rejected', 'all'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'pending' && requests.filter(r => r.status === 'PENDING').length > 0 && (
              <span className="ml-2 bg-red-500 text-white px-2 py-0.5 rounded-full text-xs">
                {requests.filter(r => r.status === 'PENDING').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900">No approval requests</h3>
          <p className="mt-1 text-gray-500">No {filter} approval requests at this time.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 border-l-4"
              style={{
                borderLeftColor:
                  request.priority === 'URGENT'
                    ? '#ef4444'
                    : request.priority === 'HIGH'
                    ? '#f97316'
                    : request.priority === 'NORMAL'
                    ? '#3b82f6'
                    : '#9ca3af'
              }}
            >
              {/* Header Row */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {request.agent_name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Request ID: <span className="font-mono">{request.approval_id}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(request.priority)}`}>
                    {request.priority}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    request.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                    request.status === 'APPROVED' ? 'bg-green-100 text-green-800 border-green-300' :
                    request.status === 'REJECTED' ? 'bg-red-100 text-red-800 border-red-300' :
                    'bg-gray-100 text-gray-800 border-gray-300'
                  }`}>
                    {request.status}
                  </span>
                </div>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Confidence</p>
                  <p className={`text-lg font-bold ${getConfidenceColor(request.confidence_score)}`}>
                    {(request.confidence_score * 100).toFixed(0)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Impact</p>
                  <p className={`text-lg font-bold ${getImpactColor(request.impact_level)}`}>
                    {request.impact_level}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Cost</p>
                  <p className="text-lg font-bold text-gray-900">
                    ${request.estimated_cost.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Created</p>
                  <p className="text-sm font-medium text-gray-700">
                    {formatTimeAgo(request.created_at)}
                  </p>
                </div>
              </div>

              {/* Action Details */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Action Details</h4>
                <div className="bg-blue-50 rounded p-3">
                  <p className="text-sm">
                    <span className="font-medium">Type:</span> {request.action_type}
                  </p>
                  {request.action_description && (
                    <p className="text-sm">
                      <span className="font-medium">Description:</span> {request.action_description}
                    </p>
                  )}
                  {request.affected_entities && request.affected_entities.entities && (
                    <p className="text-sm">
                      <span className="font-medium">Affected:</span> {request.affected_entities.entities.join(', ') || 'None'}
                    </p>
                  )}
                </div>
              </div>

              {/* Agent Reasoning */}
              {request.reasoning && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Agent Reasoning</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded border-l-4 border-blue-400">
                    {request.reasoning}
                  </p>
                </div>
              )}

              {/* Review Information - Show for approved/rejected requests */}
              {(request.status.toLowerCase() === 'approved' || request.status.toLowerCase() === 'rejected') && (request.reviewed_by || request.review_notes) && (
                <div className={`mb-4 p-4 rounded border-l-4 ${
                  request.status.toLowerCase() === 'approved'
                    ? 'bg-green-50 border-green-500'
                    : 'bg-red-50 border-red-500'
                }`}>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    {request.status.toLowerCase() === 'approved' ? '✅ Approval Details' : '❌ Rejection Details'}
                  </h4>
                  {request.reviewed_by && (
                    <p className="text-sm mb-2">
                      <span className="font-medium text-gray-700">Reviewed by:</span>{' '}
                      <span className="text-gray-900">{request.reviewed_by}</span>
                    </p>
                  )}
                  {request.reviewed_at && (
                    <p className="text-sm mb-2">
                      <span className="font-medium text-gray-700">Reviewed at:</span>{' '}
                      <span className="text-gray-900">{formatTimeAgo(request.reviewed_at)}</span>
                    </p>
                  )}
                  {request.review_notes && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
                      <p className="text-sm text-gray-800 bg-white p-2 rounded border border-gray-200">
                        {request.review_notes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Parameters */}
              <details className="mb-4">
                <summary className="cursor-pointer text-sm font-semibold text-gray-700 hover:text-blue-600">
                  View Proposed Action
                </summary>
                <pre className="mt-2 p-3 bg-gray-900 text-green-400 rounded text-xs overflow-x-auto">
                  {JSON.stringify(request.proposed_action, null, 2)}
                </pre>
              </details>

              {/* Action Buttons */}
              {request.status.toLowerCase() === 'pending' && (
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors"
                  >
                    Review & Approve
                  </button>
                  <button
                    onClick={() => {
                      setSelectedRequest(request);
                      setReviewNotes('');
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Review Approval Request</h2>

            <div className="mb-4 p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600">Request ID</p>
              <p className="font-mono text-sm">{selectedRequest.approval_id}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => {
                  setReviewerName(e.target.value);
                  localStorage.setItem('userName', e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your name"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Notes *
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 h-32"
                placeholder="Explain your decision..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleApprove(selectedRequest.approval_id)}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded"
              >
                Approve & Execute
              </button>
              <button
                onClick={() => handleReject(selectedRequest.approval_id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded"
              >
                Reject
              </button>
              <button
                onClick={() => {
                  setSelectedRequest(null);
                  setReviewNotes('');
                }}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalDashboard;
