const xlsx = require('xlsx');

const statuses = [
  { status_code: 0, status_name: 'Order Not Yet Placed', status_color: '#64748b', description: 'Purchase order has not been placed' },
  { status_code: 1, status_name: 'Order Placed', status_color: '#2563eb', description: 'Purchase order placed with vendor' },
  { status_code: 2, status_name: 'Shipping Release Issued', status_color: '#7c3aed', description: 'Shipping release has been issued' },
  { status_code: 3, status_name: 'Received at Site', status_color: '#c77700', description: 'Equipment received at plant site' },
  { status_code: 4, status_name: 'Erected at Location', status_color: '#008aa0', description: 'Equipment installed at designated location' },
  { status_code: 5, status_name: 'Hydro Tested', status_color: '#05805d', description: 'Hydraulic testing completed' },
  { status_code: 6, status_name: 'CCC/STD Released', status_color: '#5f8f00', description: 'Construction completion certificate released' },
  { status_code: 7, status_name: 'Handover to O&M', status_color: '#ff7700', description: 'Equipment handed over to Operations & Maintenance' },
  { status_code: 8, status_name: 'Commissioned', status_color: '#17833b', description: 'Equipment fully commissioned and operational' },
];

let nextEquipmentId = 9;
let nextMaintenanceId = 1;

const now = () => new Date().toISOString();

const equipment = [
  { id: 1, position_id: '3200-P-01', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 0, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Not Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Order Not Yet Placed', location: 'Unit 1 - Pump House', equipment_type: 'Pump', last_inspection_date: '2024-01-15', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 2, position_id: '3200-P-02', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 1, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Order Placed', location: 'Unit 1 - Pump House', equipment_type: 'Pump', last_inspection_date: '2024-02-10', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 3, position_id: '3200-P-03', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 2, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Not Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Not Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Not Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Shipping Release Issued', location: 'Unit 2 - Pump House', equipment_type: 'Pump', last_inspection_date: '2024-03-05', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 4, position_id: '3200-P-04', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 3, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Not Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Not Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Received at Site', location: 'Unit 2 - Storage Yard', equipment_type: 'Pump', last_inspection_date: '2024-03-20', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 5, position_id: '3200-P-05', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 8, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Not Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Not Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Not Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Commissioned', location: 'Unit 1 - Control Room', equipment_type: 'Pump', last_inspection_date: '2024-04-12', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 6, position_id: '3200-P-06', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 7, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Not Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Not Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Handover to O&M', location: 'Unit 1 - Turbine Hall', equipment_type: 'Pump', last_inspection_date: '2024-04-25', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 7, position_id: '6-3221-P-01', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 6, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Not Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Not Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Not Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'CCC/STD Released', location: 'Unit 3 - Reactor Building', equipment_type: 'Pump', last_inspection_date: '2024-05-01', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
  { id: 8, position_id: '6-3221-TK-01', storage_number: 'SN-25478', epc_po_number: 'EPC PO 12345', sub_po_number: 'SUB PO 478', sub_po_vendor: 'SUB PO Vendor', equipment_status_code: 5, npcil_spec_number: 'PC-E-165', npcil_spec_status: 'Spec Issued', drawing_number: '1&2-2358-DD', drawing_status: 'Drawing Issued', data_sheet_number: 'Data Sheet', data_sheet_status: 'Drawing Issued', as_built_drawing_number: 'As Built', epc_package_name: 'NIMEP', equip_status: 'Hydro Tested', location: 'Unit 3 - Tank Farm', equipment_type: 'Tank', last_inspection_date: '2024-05-15', next_inspection_date: null, created_at: now(), updated_at: now(), is_active: true },
];

const maintenance = [];

const statusFor = (code) => statuses.find((status) => status.status_code === Number(code)) || statuses[0];
const activeEquipment = () => equipment.filter((item) => item.is_active);
const withStatus = (item) => ({ ...item, status_name: statusFor(item.equipment_status_code).status_name, status_color: statusFor(item.equipment_status_code).status_color });

const filterEquipment = ({ search, status, package_name, type } = {}) => {
  let rows = activeEquipment();
  if (search) {
    const term = search.toLowerCase();
    rows = rows.filter((item) => [
      item.position_id,
      item.equip_status,
      item.location,
      item.sub_po_vendor,
      item.epc_package_name,
    ].some((value) => String(value || '').toLowerCase().includes(term)));
  }
  if (status !== undefined && status !== '') rows = rows.filter((item) => item.equipment_status_code === Number(status));
  if (package_name) rows = rows.filter((item) => item.epc_package_name === package_name);
  if (type) rows = rows.filter((item) => item.equipment_type === type);
  return rows.sort((a, b) => a.equipment_status_code - b.equipment_status_code || a.position_id.localeCompare(b.position_id));
};

const getAllEquipment = (query) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 50);
  const rows = filterEquipment(query).map(withStatus);
  const offset = (page - 1) * limit;

  return {
    data: rows.slice(offset, offset + limit),
    pagination: { page, limit, total: rows.length, pages: Math.ceil(rows.length / limit) || 1 },
  };
};

const getDashboardStats = () => {
  const rows = activeEquipment();
  const stats = {
    total_equipment: rows.length,
    commissioned: rows.filter((item) => item.equipment_status_code === 8).length,
    handover_om: rows.filter((item) => item.equipment_status_code === 7).length,
    order_not_placed: rows.filter((item) => item.equipment_status_code === 0).length,
    in_progress: rows.filter((item) => item.equipment_status_code >= 1 && item.equipment_status_code <= 4).length,
    testing_phase: rows.filter((item) => [5, 6].includes(item.equipment_status_code)).length,
  };

  const statusBreakdown = statuses.map((status) => ({
    ...status,
    count: rows.filter((item) => item.equipment_status_code === status.status_code).length,
  }));

  const packageBreakdown = Object.values(rows.reduce((acc, item) => {
    if (!item.epc_package_name) return acc;
    acc[item.epc_package_name] ||= { epc_package_name: item.epc_package_name, count: 0 };
    acc[item.epc_package_name].count += 1;
    return acc;
  }, {})).sort((a, b) => b.count - a.count);

  const recentActivity = [...rows]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 10)
    .map(({ position_id, equip_status, location, updated_at }) => ({ position_id, equip_status, location, updated_at }));

  return { stats, statusBreakdown, packageBreakdown, recentActivity };
};

const getEquipmentById = (id) => {
  const item = activeEquipment().find((row) => row.id === Number(id));
  if (!item) return null;
  return {
    ...withStatus(item),
    status_description: statusFor(item.equipment_status_code).description,
    maintenance_history: maintenance.filter((row) => row.equipment_id === Number(id)),
  };
};

const createEquipment = (data) => {
  const id = nextEquipmentId++;
  const item = {
    ...data,
    id,
    equipment_status_code: Number(data.equipment_status_code || 0),
    created_at: now(),
    updated_at: now(),
    is_active: true,
  };
  equipment.push(item);
  return id;
};

const updateEquipment = (id, data) => {
  const index = equipment.findIndex((item) => item.id === Number(id) && item.is_active);
  if (index === -1) return false;
  equipment[index] = { ...equipment[index], ...data, equipment_status_code: Number(data.equipment_status_code), updated_at: now() };
  return true;
};

const deleteEquipment = (id) => {
  const item = equipment.find((row) => row.id === Number(id));
  if (!item) return false;
  item.is_active = false;
  item.updated_at = now();
  return true;
};

const addMaintenanceRecord = (equipmentId, data) => {
  const record = {
    id: nextMaintenanceId++,
    equipment_id: Number(equipmentId),
    maintenance_type: data.maintenance_type,
    description: data.description,
    performed_by: data.performed_by,
    maintenance_date: now(),
    next_maintenance_date: data.next_maintenance_date || null,
    status: data.status || 'Completed',
    remarks: data.remarks || null,
    created_at: now(),
  };
  maintenance.push(record);
};

const exportWorkbook = () => {
  const rows = activeEquipment().map((item) => ({
    'Position ID': item.position_id,
    'Storage Number': item.storage_number,
    'EPC PO Number': item.epc_po_number,
    'Sub PO Number': item.sub_po_number,
    Vendor: item.sub_po_vendor,
    Status: statusFor(item.equipment_status_code).status_name,
    'NPCIL Spec': item.npcil_spec_number,
    'Spec Status': item.npcil_spec_status,
    'Drawing No': item.drawing_number,
    'Drawing Status': item.drawing_status,
    'Data Sheet': item.data_sheet_number,
    'Data Sheet Status': item.data_sheet_status,
    Package: item.epc_package_name,
    'Equipment Status': item.equip_status,
    Location: item.location,
    Type: item.equipment_type,
    'Last Inspection': item.last_inspection_date,
    'Last Updated': item.updated_at,
  }));
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(rows);
  xlsx.utils.book_append_sheet(wb, ws, 'Equipment Status');
  return xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
};

// ============================================================
// MAINTENANCE MODULE - Enhanced devStore additions
// ============================================================

const maintenanceRecords = [
  { id: 1, equipment_id: 1, maintenance_type: 'Preventive', priority: 'High', description: 'Quarterly lubrication and bearing inspection', engineer_name: 'Ravi Kumar', performed_by: 'Ravi Kumar', scheduled_date: '2024-01-10', completion_date: '2024-01-10', maintenance_date: '2024-01-10', next_maintenance_date: '2024-04-10', status: 'Completed', remarks: 'All bearings in good condition. Lubrication applied.', created_at: new Date('2024-01-10').toISOString() },
  { id: 2, equipment_id: 2, maintenance_type: 'Inspection', priority: 'Medium', description: 'Annual safety inspection per NPCIL guidelines', engineer_name: 'Priya Sharma', performed_by: 'Priya Sharma', scheduled_date: '2024-02-05', completion_date: '2024-02-05', maintenance_date: '2024-02-05', next_maintenance_date: '2025-02-05', status: 'Completed', remarks: 'Passed all safety checks. Documentation updated.', created_at: new Date('2024-02-05').toISOString() },
  { id: 3, equipment_id: 3, maintenance_type: 'Corrective', priority: 'Critical', description: 'Seal replacement after coolant leak detected', engineer_name: 'Amit Joshi', performed_by: 'Amit Joshi', scheduled_date: '2024-03-01', completion_date: '2024-03-02', maintenance_date: '2024-03-02', next_maintenance_date: null, status: 'Completed', remarks: 'Seal replaced. Pressure test passed. Leak resolved.', created_at: new Date('2024-03-01').toISOString() },
  { id: 4, equipment_id: 4, maintenance_type: 'Calibration', priority: 'High', description: 'Pressure gauge and sensor calibration', engineer_name: 'Sunita Patel', performed_by: 'Sunita Patel', scheduled_date: '2024-03-15', completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Scheduled', remarks: null, created_at: new Date('2024-03-10').toISOString() },
  { id: 5, equipment_id: 5, maintenance_type: 'Preventive', priority: 'Medium', description: 'Filter replacement and oil change', engineer_name: 'Deepak Nair', performed_by: 'Deepak Nair', scheduled_date: '2024-04-01', completion_date: '2024-04-01', maintenance_date: '2024-04-01', next_maintenance_date: '2024-07-01', status: 'Completed', remarks: 'Filters replaced. Oil changed. Performance nominal.', created_at: new Date('2024-04-01').toISOString() },
  { id: 6, equipment_id: 6, maintenance_type: 'Inspection', priority: 'Low', description: 'Visual inspection of external components', engineer_name: 'Meera Singh', performed_by: 'Meera Singh', scheduled_date: '2024-04-20', completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Pending', remarks: null, created_at: new Date('2024-04-18').toISOString() },
  { id: 7, equipment_id: 1, maintenance_type: 'Preventive', priority: 'High', description: 'Overdue quarterly maintenance check', engineer_name: 'Ravi Kumar', performed_by: 'Ravi Kumar', scheduled_date: '2023-10-01', completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Pending', remarks: 'Scheduled but postponed due to operational constraints', created_at: new Date('2023-09-25').toISOString() },
  { id: 8, equipment_id: 7, maintenance_type: 'Corrective', priority: 'Critical', description: 'Emergency repair of valve actuator failure', engineer_name: 'Amit Joshi', performed_by: 'Amit Joshi', scheduled_date: '2024-05-01', completion_date: '2024-05-01', maintenance_date: '2024-05-01', next_maintenance_date: null, status: 'Completed', remarks: 'Actuator replaced. System tested and operational.', created_at: new Date('2024-05-01').toISOString() },
  { id: 9, equipment_id: 8, maintenance_type: 'Calibration', priority: 'Medium', description: 'Tank level sensor recalibration', engineer_name: 'Sunita Patel', performed_by: 'Sunita Patel', scheduled_date: '2024-05-10', completion_date: '2024-05-10', maintenance_date: '2024-05-10', next_maintenance_date: '2024-11-10', status: 'Completed', remarks: 'Calibration complete. Readings within tolerance.', created_at: new Date('2024-05-10').toISOString() },
  { id: 10, equipment_id: 2, maintenance_type: 'Preventive', priority: 'High', description: 'Upcoming: 6-month maintenance cycle', engineer_name: 'Priya Sharma', performed_by: null, scheduled_date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0], completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Scheduled', remarks: null, created_at: now() },
  { id: 11, equipment_id: 3, maintenance_type: 'Inspection', priority: 'Critical', description: 'Critical overdue inspection - nuclear safety requirement', engineer_name: 'Amit Joshi', performed_by: null, scheduled_date: new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0], completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Pending', remarks: 'Delayed pending spare parts delivery', created_at: new Date(Date.now() - 15 * 86400000).toISOString() },
  { id: 12, equipment_id: 4, maintenance_type: 'Preventive', priority: 'Medium', description: 'Due in 7 days: lubrication check', engineer_name: 'Deepak Nair', performed_by: null, scheduled_date: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0], completion_date: null, maintenance_date: null, next_maintenance_date: null, status: 'Scheduled', remarks: null, created_at: now() },
];

let nextMaintId = maintenanceRecords.length + 1;

const getAllMaintenance = (query = {}) => {
  const { equipment_id, vendor, maintenance_type, priority, status, date_from, date_to, search } = query;
  let records = [...maintenanceRecords];

  if (equipment_id) records = records.filter(m => m.equipment_id === Number(equipment_id));
  if (maintenance_type) records = records.filter(m => m.maintenance_type === maintenance_type);
  if (priority) records = records.filter(m => m.priority === priority);
  if (status) records = records.filter(m => m.status === status);
  if (date_from) records = records.filter(m => m.scheduled_date && m.scheduled_date >= date_from);
  if (date_to) records = records.filter(m => m.scheduled_date && m.scheduled_date <= date_to);
  if (search) {
    const term = search.toLowerCase();
    records = records.filter(m =>
      String(m.description || '').toLowerCase().includes(term) ||
      String(m.engineer_name || '').toLowerCase().includes(term) ||
      String(m.maintenance_type || '').toLowerCase().includes(term)
    );
  }
  if (vendor) {
    const term = vendor.toLowerCase();
    const eqIds = equipment.filter(e => String(e.sub_po_vendor || '').toLowerCase().includes(term)).map(e => e.id);
    records = records.filter(m => eqIds.includes(m.equipment_id));
  }

  return records.map(m => {
    const eq = equipment.find(e => e.id === m.equipment_id);
    return {
      ...m,
      position_id: eq?.position_id,
      sub_po_vendor: eq?.sub_po_vendor,
      equipment_type: eq?.equipment_type,
      location: eq?.location,
      equipment_status_code: eq?.equipment_status_code,
    };
  }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

const getMaintenanceDashboard = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const in30Days = new Date(today.getTime() + 30 * 86400000);
  const in7Days = new Date(today.getTime() + 7 * 86400000);

  const total = maintenanceRecords.length;
  const completed = maintenanceRecords.filter(m => m.status === 'Completed').length;
  const scheduled = maintenanceRecords.filter(m => ['Scheduled', 'Pending'].includes(m.status)).length;
  const overdue = maintenanceRecords.filter(m => !['Completed', 'Cancelled'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) < today).length;
  const upcoming_30 = maintenanceRecords.filter(m => ['Scheduled', 'Pending'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) >= today && new Date(m.scheduled_date) <= in30Days).length;

  // Type distribution
  const typeCounts = {};
  maintenanceRecords.forEach(m => { typeCounts[m.maintenance_type] = (typeCounts[m.maintenance_type] || 0) + 1; });
  const typeDistribution = Object.entries(typeCounts).map(([maintenance_type, count]) => ({ maintenance_type, count }));

  // Monthly trend (last 6 months)
  const monthlyMap = {};
  maintenanceRecords.forEach(m => {
    if (m.maintenance_date || m.completion_date) {
      const d = new Date(m.maintenance_date || m.completion_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap[key] = (monthlyMap[key] || 0) + 1;
    }
  });
  const monthlyTrend = Object.entries(monthlyMap).sort((a, b) => a[0].localeCompare(b[0])).map(([month, count]) => ({ month, count }));

  const overdueList = maintenanceRecords.filter(m => !['Completed', 'Cancelled'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) < today).map(m => {
    const eq = equipment.find(e => e.id === m.equipment_id);
    return { ...m, position_id: eq?.position_id, equipment_type: eq?.equipment_type, location: eq?.location };
  }).sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date));

  const dueSoonList = maintenanceRecords.filter(m => ['Scheduled', 'Pending'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) >= today && new Date(m.scheduled_date) <= in7Days).map(m => {
    const eq = equipment.find(e => e.id === m.equipment_id);
    return { ...m, position_id: eq?.position_id, equipment_type: eq?.equipment_type, location: eq?.location };
  }).sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date));

  return { stats: { total, completed, scheduled, overdue, upcoming_30 }, typeDistribution, monthlyTrend, overdueList, dueSoonList };
};

const getEquipmentMaintenance = (id) => {
  const today = new Date().toISOString().split('T')[0];
  const eq = equipment.find(e => e.id === Number(id));
  const records = maintenanceRecords.filter(m => m.equipment_id === Number(id));

  // Compute health score
  let score = 100;
  const todayDate = new Date(today);
  const overdueCount = records.filter(m => !['Completed', 'Cancelled'].includes(m.status) && m.scheduled_date && new Date(m.scheduled_date) < todayDate).length;
  score -= overdueCount * 15;
  const completedRecs = records.filter(m => m.status === 'Completed');
  if (completedRecs.length === 0) { score -= 20; }
  else {
    const lastDate = new Date(Math.max(...completedRecs.map(m => new Date(m.maintenance_date || m.created_at))));
    const daysSince = (todayDate - lastDate) / 86400000;
    if (daysSince > 365) score -= 25; else if (daysSince > 180) score -= 15; else if (daysSince > 90) score -= 5;
  }
  const criticalOverdue = records.filter(m => !['Completed', 'Cancelled'].includes(m.status) && ['Critical', 'High'].includes(m.priority) && m.scheduled_date && new Date(m.scheduled_date) < todayDate).length;
  score -= criticalOverdue * 10;
  if (eq && [7, 8].includes(eq.equipment_status_code)) score = Math.min(score + 5, 100);
  score = Math.max(0, Math.min(100, score));

  let level, color;
  if (score >= 85) { level = 'Excellent'; color = '#17833b'; }
  else if (score >= 70) { level = 'Good'; color = '#5f8f00'; }
  else if (score >= 50) { level = 'Warning'; color = '#c77700'; }
  else { level = 'Critical'; color = '#d93025'; }

  return { records, health: { score, level, color, overdueCount, totalRecords: records.length } };
};

const createMaintenanceRecord = (data) => {
  const id = nextMaintId++;
  const record = { id, ...data, equipment_id: Number(data.equipment_id), created_at: now() };
  maintenanceRecords.push(record);
  return id;
};

const updateMaintenanceRecord = (id, data) => {
  const idx = maintenanceRecords.findIndex(m => m.id === Number(id));
  if (idx === -1) return false;
  maintenanceRecords[idx] = { ...maintenanceRecords[idx], ...data };
  return true;
};

const deleteMaintenanceRecord = (id) => {
  const idx = maintenanceRecords.findIndex(m => m.id === Number(id));
  if (idx === -1) return false;
  maintenanceRecords.splice(idx, 1);
  return true;
};

module.exports = {
  statuses,
  getAllEquipment,
  getDashboardStats,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  addMaintenanceRecord,
  exportWorkbook,
  getAllMaintenance,
  getMaintenanceDashboard,
  getEquipmentMaintenance,
  createMaintenanceRecord,
  updateMaintenanceRecord,
  deleteMaintenanceRecord,
};

// ============================================================
// AUTH MODULE - Users & Activity Logs (dev fallback store)
// ============================================================

const bcrypt = require('bcryptjs');

let nextUserId = 3;
let nextLogId = 1;

// Passwords hashed once at module load: admin/Admin@123, viewer/Viewer@123
const users = [
  {
    id: 1, username: 'admin', full_name: 'System Administrator', email: 'admin@cadmatic-ems.local',
    password_hash: bcrypt.hashSync('Admin@123', 10), role: 'Admin', status: 'Active',
    last_login: null, created_at: now(), updated_at: now(),
  },
  {
    id: 2, username: 'viewer', full_name: 'Demo Viewer', email: 'viewer@cadmatic-ems.local',
    password_hash: bcrypt.hashSync('Viewer@123', 10), role: 'Viewer', status: 'Active',
    last_login: null, created_at: now(), updated_at: now(),
  },
];

const activityLogs = [];

const sanitizeUser = (u) => {
  if (!u) return null;
  const { password_hash, ...rest } = u;
  return rest;
};

const findUserByUsername = (username) => users.find(u => u.username.toLowerCase() === String(username).toLowerCase());
const findUserById = (id) => users.find(u => u.id === Number(id));

const getAllUsers = () => users.map(sanitizeUser).sort((a, b) => a.id - b.id);

const createUser = ({ username, full_name, email, password_hash, role, status }) => {
  const id = nextUserId++;
  const user = {
    id, username, full_name, email: email || null, password_hash,
    role: role || 'Viewer', status: status || 'Active',
    last_login: null, created_at: now(), updated_at: now(),
  };
  users.push(user);
  return sanitizeUser(user);
};

const updateUser = (id, data) => {
  const idx = users.findIndex(u => u.id === Number(id));
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...data, updated_at: now() };
  return sanitizeUser(users[idx]);
};

const deleteUser = (id) => {
  const idx = users.findIndex(u => u.id === Number(id));
  if (idx === -1) return false;
  users.splice(idx, 1);
  return true;
};

const touchLastLogin = (id) => {
  const idx = users.findIndex(u => u.id === Number(id));
  if (idx === -1) return;
  users[idx].last_login = now();
};

const createActivityLog = ({ user_id, username, action, entity_type, entity_id, details, ip_address }) => {
  const id = nextLogId++;
  const log = {
    id, user_id: user_id || null, username: username || 'system', action,
    entity_type: entity_type || null, entity_id: entity_id != null ? String(entity_id) : null,
    details: details || null, ip_address: ip_address || null, created_at: now(),
  };
  activityLogs.unshift(log); // reverse chronological
  return log;
};

const getActivityLogs = ({ limit = 100, action, username } = {}) => {
  let logs = [...activityLogs];
  if (action) logs = logs.filter(l => l.action === action);
  if (username) logs = logs.filter(l => l.username?.toLowerCase().includes(String(username).toLowerCase()));
  return logs.slice(0, Number(limit) || 100);
};

module.exports = {
  ...module.exports,
  findUserByUsername,
  findUserById,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  touchLastLogin,
  sanitizeUser,
  createActivityLog,
  getActivityLogs,
};
