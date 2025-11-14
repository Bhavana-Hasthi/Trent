import { useState } from "react";
import SalesTab from "./components/SalesTab";
import StoreTab from "./components/StoreTab";
import InventoryTab from "./components/InventoryTab";
import ChannelTab from "./components/ChannelTab";
import SummaryTab from "./components/SummaryTab";
import SimulatorTab from "./components/SimulatorTab";

const TAB_LIST = ["Sales", "Store", "Inventory", "Channel", "Summary", "Simulator"];

const TAB_EMOJIS: Record<string, string> = {
  Sales: "💰",
  Store: "🏬",
  Inventory: "📦",
  Channel: "📊",
  Summary: "📝",
  Simulator: "🧪",
};

export default function DashboardTabs() {
  const [activeTab, setActiveTab] = useState("Sales");

  return (
    <div>
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20"
        style={{ borderBottom: "1px solid #eee" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {TAB_LIST.map((tab) => (
            <button
              key={tab}
              style={{
                background: "none",
                border: "none",
                borderBottom: activeTab === tab ? "2px solid #007bff" : "none",
                color: activeTab === tab ? "#007bff" : "#333",
                fontWeight: activeTab === tab ? "bold" : "normal",
                padding: "12px 0",
                width: "100%",
                cursor: "pointer",
                outline: "none",
                fontSize: "1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5em",
              }}
              onClick={() => setActiveTab(tab)}
            >
              <span style={{ fontSize: "1.2em" }}>{TAB_EMOJIS[tab]}</span>
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20" style={{ marginTop: 24 }}>
        {activeTab === "Sales" && <SalesTab />}
        {activeTab === "Store" && <StoreTab />}
        {activeTab === "Inventory" && <InventoryTab />}
        {activeTab === "Channel" && <ChannelTab />}
        {activeTab === "Summary" && <SummaryTab />}
        {activeTab === "Simulator" && <SimulatorTab />}
      </div>
    </div>
  );
}