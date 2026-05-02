"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Trash2 } from "lucide-react";

type TableType = {
  id: number;
  name: string;
  quantity: number;
  available: boolean; // overall table status
  showToCustomer: boolean; // whether it’s available for booking
};

export default function AdminManageTable() {
  const [tables, setTables] = useState<TableType[]>([]);
  const [newTableName, setNewTableName] = useState("");
  const [newTableQuantity, setNewTableQuantity] = useState(1);

  // Load tables from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("tables") || "[]");
    setTables(stored);
  }, []);

  // Save tables whenever they change
  useEffect(() => {
    localStorage.setItem("tables", JSON.stringify(tables));
  }, [tables]);

  const addTable = () => {
    if (!newTableName) return;
    const newTable: TableType = {
      id: Date.now(),
      name: newTableName,
      quantity: newTableQuantity,
      available: true,
      showToCustomer: true,
    };
    setTables([...tables, newTable]);
    setNewTableName("");
    setNewTableQuantity(1);
  };

  const updateQuantity = (id: number, qty: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, quantity: qty } : t))
    );
  };

  const toggleAvailable = (id: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, available: !t.available } : t))
    );
  };

  const toggleShowToCustomer = (id: number) => {
    setTables((prev) =>
      prev.map((t) => (t.id === id ? { ...t, showToCustomer: !t.showToCustomer } : t))
    );
  };

  const deleteTable = (id: number) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
  };

  const submitAvailability = () => {
    // Save the updated "showToCustomer" statuses to localStorage
    localStorage.setItem("tables", JSON.stringify(tables));
    alert("Table availability updated for customers!");
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-3xl mx-auto space-y-6">

          {/* Add New Table */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-bold text-orange-600">➕ Add New Table Type</h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  placeholder="Table Name (AC, Non-AC, VIP)"
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                />
                <Input
                  type="number"
                  min={1}
                  placeholder="Quantity"
                  value={newTableQuantity}
                  onChange={(e) => setNewTableQuantity(Number(e.target.value))}
                  className="w-28"
                />
                <Button onClick={addTable}>Add Table</Button>
              </div>
            </CardContent>
          </Card>

          {/* Manage Tables */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-orange-600">
                🪑 Manage Tables
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {tables.length === 0 && <p className="text-gray-500">No tables added yet.</p>}
              {tables.map((table) => (
                <div
                  key={table.id}
                  className="flex items-center justify-between gap-3 border rounded-lg p-4 bg-white"
                >
                  <div className="flex-1 space-y-1">
                    <p className="font-medium text-gray-800">{table.name}</p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Total:</span>
                        <Input
                          type="number"
                          min={1}
                          className="w-20 h-8 text-sm"
                          value={table.quantity}
                          onChange={(e) =>
                            updateQuantity(table.id, Number(e.target.value))
                          }
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Status:</span>
                        <Switch
                          checked={table.available}
                          onCheckedChange={() => toggleAvailable(table.id)}
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => deleteTable(table.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Table Available Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold text-orange-600">
                ✅ Table Availability for Customers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {tables.map((table) => (
                <div
                  key={table.id}
                  className="flex items-center justify-between gap-3 border rounded-lg p-4 bg-white"
                >
                  <span className="font-medium text-gray-800">{table.name}</span>
                  <Switch
                    checked={table.showToCustomer}
                    onCheckedChange={() => toggleShowToCustomer(table.id)}
                  />
                </div>
              ))}

              <Button
                className="mt-4 w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold"
                onClick={submitAvailability}
              >
                Submit Availability
              </Button>
            </CardContent>
          </Card>

        </div>
      </main>

      <Footer />
    </>
  );
}
