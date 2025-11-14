import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { apiConfig } from '../apiConfig';

interface InventoryNeed {
  sku_id: string;
  sku_name: string;
  current_quantity: number;
  reorder_point: number;
  recommended_quantity: number;
  unit_price: number;
  total_cost: number;
  vendor_id: string;
  store_id: string;
  urgency: string;
}

interface PurchaseOrder {
  po_number: string;
  sku_name: string;
  vendor_name: string;
  quantity: number;
  total_value: number;
  created_at: string;
  status?: string;
}

const PurchaseOrderManager: React.FC = () => {
  const [inventoryNeeds, setInventoryNeeds] = useState<InventoryNeed[]>([]);
  const [pendingPOs, setPendingPOs] = useState<PurchaseOrder[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [autoGenLoading, setAutoGenLoading] = useState(false);

  useEffect(() => {
    fetchInventoryNeeds();
    fetchPendingPOs();
    fetchStats();
  }, []);

  const fetchInventoryNeeds = async () => {
    try {
      const response = await axios.get(`${apiConfig.baseURL}/api/purchase-orders/analyze-inventory`);
      setInventoryNeeds(response.data.recommendations || []);
    } catch (error) {
      console.error('Failed to fetch inventory needs:', error);
    }
  };

  const fetchPendingPOs = async () => {
    try {
      const response = await axios.get(`${apiConfig.baseURL}/api/purchase-orders/pending`);
      setPendingPOs(response.data.pending_pos || []);
    } catch (error) {
      console.error('Failed to fetch pending POs:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${apiConfig.baseURL}/api/purchase-orders/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleAutoGenerate = async () => {
    if (!confirm('Auto-generate purchase orders for all low-stock items?')) return;

    try {
      setAutoGenLoading(true);

      const response = await axios.post(`${apiConfig.baseURL}/api/purchase-orders/auto-generate`, {
        max_total_cost: 50000,
        require_approval_threshold: 5000
      });

      alert(response.data.message);
      fetchInventoryNeeds();
      fetchPendingPOs();
      fetchStats();
    } catch (error: any) {
      console.error('Auto-generate failed:', error);
      alert(`Failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setAutoGenLoading(false);
    }
  };

  const handleCreatePO = async (item: InventoryNeed) => {
    try {
      setLoading(true);

      // Create draft
      const draftResponse = await axios.post(`${apiConfig.baseURL}/api/purchase-orders/draft`, {
        sku_id: item.sku_id,
        quantity: item.recommended_quantity,
        vendor_id: item.vendor_id,
        store_id: item.store_id,
        notes: `Auto-generated from low stock alert`
      });

      const draft = draftResponse.data.draft;

      // Submit for approval or create directly
      if (draft.total_value >= 5000) {
        // Submit for approval
        await axios.post(`${apiConfig.baseURL}/api/purchase-orders/submit-for-approval`, draft);
        alert(`PO submitted for approval (value: $${draft.total_value})`);
      } else {
        // Create directly
        await axios.post(`${apiConfig.baseURL}/api/purchase-orders/create`, {
          po_draft: draft,
          approved_by: 'USER'
        });
        alert(`PO created successfully!`);
      }

      fetchInventoryNeeds();
      fetchPendingPOs();
      fetchStats();
    } catch (error: any) {
      console.error('Failed to create PO:', error);
      alert(`Failed: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReceivePO = async (poNumber: string) => {
    try {
      await axios.post(`${apiConfig.baseURL}/api/purchase-orders/receive`, {
        po_number: poNumber
      });

      alert(`PO ${poNumber} marked as received!`);
      fetchPendingPOs();
      fetchStats();
    } catch (error: any) {
      console.error('Failed to receive PO:', error);
      alert(`Failed: ${error.response?.data?.detail || error.message}`);
    }
  };

  const getUrgencyColor = (urgency: string) => {
    return urgency === 'HIGH' ? 'text-red-600 font-bold' : 'text-orange-600';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Purchase Order Management</h1>
        <p className="text-gray-600">Automated PO creation with AI-powered recommendations</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500 uppercase">Total POs</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total_pos}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500 uppercase">Pending</p>
            <p className="text-3xl font-bold text-orange-600">{stats.pending_pos}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500 uppercase">Received</p>
            <p className="text-3xl font-bold text-green-600">{stats.received_pos}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm text-gray-500 uppercase">Total Value</p>
            <p className="text-3xl font-bold text-blue-600">${stats.total_value?.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Auto-Generate Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">🤖 Autonomous PO Generation</h2>
            <p className="text-blue-100">
              Let AI analyze inventory and create purchase orders automatically
            </p>
            <p className="text-sm text-blue-200 mt-2">
              {inventoryNeeds.length} items need restocking •
              Estimated total: ${inventoryNeeds.reduce((sum, item) => sum + item.total_cost, 0).toLocaleString()}
            </p>
          </div>
          <button
            onClick={handleAutoGenerate}
            disabled={autoGenLoading || inventoryNeeds.length === 0}
            className="bg-white text-blue-600 hover:bg-blue-50 font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {autoGenLoading ? (
              <>
                <span className="inline-block animate-spin mr-2">⚙️</span>
                Generating...
              </>
            ) : (
              'Auto-Generate POs'
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Needs */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">📦 Items Needing Restock</h2>
            <p className="text-gray-600 text-sm">
              {inventoryNeeds.length} items below reorder point
            </p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {inventoryNeeds.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg">✅ All items well stocked!</p>
                <p className="text-sm mt-2">No purchase orders needed at this time.</p>
              </div>
            ) : (
              <div className="divide-y">
                {inventoryNeeds.map((item) => (
                  <div key={item.sku_id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{item.sku_name}</h3>
                        <p className="text-sm text-gray-600">SKU: {item.sku_id}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        item.urgency === 'HIGH'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {item.urgency}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Current: </span>
                        <span className={`font-semibold ${getUrgencyColor(item.urgency)}`}>
                          {item.current_quantity}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Reorder Point: </span>
                        <span className="font-semibold">{item.reorder_point}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Recommended: </span>
                        <span className="font-semibold text-green-600">
                          {item.recommended_quantity}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Cost: </span>
                        <span className="font-semibold">${item.total_cost.toLocaleString()}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCreatePO(item)}
                      disabled={loading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded transition-colors disabled:opacity-50"
                    >
                      Create Purchase Order
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pending POs */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-800">⏳ Pending Purchase Orders</h2>
            <p className="text-gray-600 text-sm">
              {pendingPOs.length} orders awaiting receipt
            </p>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {pendingPOs.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg">No pending orders</p>
                <p className="text-sm mt-2">All purchase orders have been received.</p>
              </div>
            ) : (
              <div className="divide-y">
                {pendingPOs.map((po) => (
                  <div key={po.po_number} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{po.sku_name}</h3>
                        <p className="text-sm text-gray-600 font-mono">{po.po_number}</p>
                      </div>
                      <span className="px-2 py-1 rounded text-xs font-bold bg-yellow-100 text-yellow-800">
                        PENDING
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-gray-500">Vendor: </span>
                        <span className="font-medium">{po.vendor_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Quantity: </span>
                        <span className="font-semibold">{po.quantity}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Value: </span>
                        <span className="font-semibold">${po.total_value.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Created: </span>
                        <span className="text-xs">
                          {new Date(po.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleReceivePO(po.po_number)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2 px-4 rounded transition-colors"
                    >
                      Mark as Received
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
        <h3 className="font-semibold text-blue-900 mb-2">ℹ️ How It Works</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• AI analyzes inventory levels across all stores</li>
          <li>• Identifies items below reorder point</li>
          <li>• Calculates optimal order quantities</li>
          <li>• Small orders ($&lt;5K) are auto-approved</li>
          <li>• Large orders require human approval via HITL system</li>
        </ul>
      </div>
    </div>
  );
};

export default PurchaseOrderManager;
